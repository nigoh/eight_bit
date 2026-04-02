import { useRef, useEffect, useCallback, useState } from 'react';
import { useSongStore } from '../../store/songStore';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../audio/AudioEngine';
import { sequencer } from '../../audio/Sequencer';
import { buildGameNotes, judgeHit, getSongDuration } from '../../game/RhythmEngine';
import { GameLoop } from '../../game/GameLoop';
import { InputHandler } from '../../game/InputHandler';
import { ScoreDisplay } from './ScoreDisplay';
import { ResultsScreen } from './ResultsScreen';
import { PixelButton } from '../PixelButton';

interface PlayViewProps {
  onBackToCompose: () => void;
}

export function PlayView({ onBackToCompose }: PlayViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameLoopRef = useRef<GameLoop | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);
  const song = useSongStore((s) => s.song);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const isFinished = useGameStore((s) => s.isFinished);
  const addJudgment = useGameStore((s) => s.addJudgment);
  const setGameNotes = useGameStore((s) => s.setGameNotes);
  const startGame = useGameStore((s) => s.startGame);
  const endGame = useGameStore((s) => s.endGame);
  const resetGame = useGameStore((s) => s.resetGame);

  const [countdown, setCountdown] = useState<number | null>(null);

  // Check if song has any notes
  const hasNotes = song.tracks.some((t) => t.notes.length > 0);

  // Resize canvas
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const startPlaying = useCallback(() => {
    if (!canvasRef.current) return;

    resetGame();
    audioEngine.resume();

    const gameNotes = buildGameNotes(song);
    setGameNotes(gameNotes);

    const gameLoop = new GameLoop();
    gameLoop.setCanvas(canvasRef.current);
    gameLoop.setGameNotes(gameNotes);
    gameLoop.setSongDuration(getSongDuration(song));
    gameLoop.setOnEnd(() => {
      endGame();
      inputHandlerRef.current?.stop();
    });
    gameLoop.setOnMiss(() => {
      addJudgment('miss');
    });
    gameLoopRef.current = gameLoop;

    // Countdown
    setCountdown(3);
    let count = 3;
    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
      } else {
        setCountdown(null);
        clearInterval(countdownInterval);

        // Start game
        startGame();
        gameLoop.start();

        // Start audio playback
        const startTime = gameLoop.getStartTime();
        for (const track of song.tracks) {
          const secondsPerStep = 60.0 / song.bpm / 4;
          for (const note of track.notes) {
            const noteTime = startTime + note.step * secondsPerStep;
            const duration = secondsPerStep * 0.8;
            audioEngine.playNote(track.channel, note.pitch, noteTime, duration, note.velocity);
          }
        }

        // Start input handler
        const inputHandler = new InputHandler();
        inputHandler.start((lane) => {
          const currentTime = gameLoop.getCurrentTime();
          const result = judgeHit(gameNotes, currentTime, lane);
          if (result) {
            gameNotes[result.noteIndex].hit = true;
            gameNotes[result.noteIndex].judgment = result.judgment;
            addJudgment(result.judgment);
            gameLoop.setLastJudgment(result.judgment, Date.now());
          }
        });
        inputHandlerRef.current = inputHandler;
      }
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [song, resetGame, setGameNotes, startGame, endGame, addJudgment]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      gameLoopRef.current?.stop();
      inputHandlerRef.current?.stop();
      sequencer.stop();
    };
  }, []);

  const handleRetry = useCallback(() => {
    gameLoopRef.current?.stop();
    inputHandlerRef.current?.stop();
    resetGame();
    startPlaying();
  }, [resetGame, startPlaying]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#0A0A1A',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />

      {/* Score overlay */}
      {isPlaying && <ScoreDisplay />}

      {/* Countdown */}
      {countdown !== null && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 15,
        }}>
          <span style={{
            fontSize: '64px',
            color: 'var(--color-accent)',
            textShadow: '0 0 30px var(--color-accent)',
            fontFamily: 'var(--font-pixel)',
          }}>
            {countdown}
          </span>
        </div>
      )}

      {/* Results */}
      {isFinished && (
        <ResultsScreen onBack={onBackToCompose} onRetry={handleRetry} />
      )}

      {/* Start screen */}
      {!isPlaying && !isFinished && countdown === null && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(10, 10, 26, 0.9)',
          gap: 'var(--spacing-lg)',
          zIndex: 15,
        }}>
          <h2 style={{
            fontSize: 'var(--font-size-xl)',
            color: 'var(--color-accent)',
            textShadow: '3px 3px 0 rgba(0,0,0,0.8)',
          }}>
            PLAY MODE
          </h2>
          <p style={{
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-dim)',
            textAlign: 'center',
            lineHeight: '2',
          }}>
            {hasNotes
              ? `"${song.name}" - ${song.tracks.reduce((sum, t) => sum + t.notes.length, 0)} NOTES`
              : 'NO NOTES! GO COMPOSE FIRST!'}
          </p>
          <p style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-dim)',
          }}>
            USE D F J K KEYS
          </p>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
            {hasNotes && (
              <PixelButton onClick={startPlaying}>START</PixelButton>
            )}
            <PixelButton variant="secondary" onClick={onBackToCompose}>
              BACK
            </PixelButton>
          </div>
        </div>
      )}
    </div>
  );
}
