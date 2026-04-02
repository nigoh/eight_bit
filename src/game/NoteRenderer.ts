import type { GameNote } from '../types';
import { CHANNEL_COLORS, CHANNELS, LANE_KEY_LABELS, RHYTHM_LANES } from '../constants';

const HIT_ZONE_Y_RATIO = 0.85; // Hit zone at 85% from top
const NOTE_HEIGHT = 16;
const NOTE_WIDTH_RATIO = 0.7; // 70% of lane width
const SCROLL_SPEED = 400; // pixels per second

interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  laneWidth: number;
  hitZoneY: number;
}

export function renderFrame(
  canvas: HTMLCanvasElement,
  gameNotes: GameNote[],
  currentTime: number,
  lastJudgment: string | null,
  lastJudgmentTime: number,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  const laneWidth = width / RHYTHM_LANES;
  const hitZoneY = height * HIT_ZONE_Y_RATIO;

  const rc: RenderContext = { ctx, width, height, laneWidth, hitZoneY };

  // Clear
  ctx.fillStyle = '#0A0A1A';
  ctx.fillRect(0, 0, width, height);

  // Disable smoothing for pixel art
  ctx.imageSmoothingEnabled = false;

  drawLanes(rc);
  drawHitZone(rc);
  drawNotes(rc, gameNotes, currentTime);
  drawLaneLabels(rc);
  drawJudgmentText(rc, lastJudgment, lastJudgmentTime);
}

function drawLanes(rc: RenderContext): void {
  const { ctx, height, laneWidth } = rc;

  for (let i = 1; i < RHYTHM_LANES; i++) {
    const x = i * laneWidth;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
}

function drawHitZone(rc: RenderContext): void {
  const { ctx, width, hitZoneY } = rc;

  // Hit zone line
  ctx.strokeStyle = 'rgba(233, 69, 96, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, hitZoneY);
  ctx.lineTo(width, hitZoneY);
  ctx.stroke();

  // Hit zone glow
  const gradient = ctx.createLinearGradient(0, hitZoneY - 20, 0, hitZoneY + 20);
  gradient.addColorStop(0, 'rgba(233, 69, 96, 0)');
  gradient.addColorStop(0.5, 'rgba(233, 69, 96, 0.15)');
  gradient.addColorStop(1, 'rgba(233, 69, 96, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, hitZoneY - 20, width, 40);
}

function drawNotes(
  rc: RenderContext,
  gameNotes: GameNote[],
  currentTime: number,
): void {
  const { ctx, laneWidth, hitZoneY } = rc;

  for (const note of gameNotes) {
    if (note.hit) continue;

    const timeDiff = note.time - currentTime;
    const y = hitZoneY - timeDiff * SCROLL_SPEED;

    // Only draw if visible
    if (y < -NOTE_HEIGHT || y > rc.height + NOTE_HEIGHT) continue;

    const x = note.lane * laneWidth + (laneWidth - laneWidth * NOTE_WIDTH_RATIO) / 2;
    const noteWidth = laneWidth * NOTE_WIDTH_RATIO;
    const color = CHANNEL_COLORS[CHANNELS[note.lane]];

    // Note body
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y - NOTE_HEIGHT / 2), Math.floor(noteWidth), NOTE_HEIGHT);

    // Note border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.floor(x), Math.floor(y - NOTE_HEIGHT / 2), Math.floor(noteWidth), NOTE_HEIGHT);

    // Glow effect
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.fillRect(Math.floor(x), Math.floor(y - NOTE_HEIGHT / 2), Math.floor(noteWidth), NOTE_HEIGHT);
    ctx.shadowBlur = 0;
  }
}

function drawLaneLabels(rc: RenderContext): void {
  const { ctx, height, laneWidth } = rc;

  ctx.font = '14px "Press Start 2P"';
  ctx.textAlign = 'center';

  for (let i = 0; i < RHYTHM_LANES; i++) {
    const x = i * laneWidth + laneWidth / 2;
    const color = CHANNEL_COLORS[CHANNELS[i]];
    ctx.fillStyle = color;
    ctx.fillText(LANE_KEY_LABELS[i], x, height - 10);
  }
}

function drawJudgmentText(
  rc: RenderContext,
  judgment: string | null,
  judgmentTime: number,
): void {
  if (!judgment) return;

  const elapsed = Date.now() - judgmentTime;
  if (elapsed > 500) return; // Show for 500ms

  const { ctx, width, hitZoneY } = rc;
  const alpha = 1 - elapsed / 500;
  const yOffset = -elapsed * 0.05;

  const colors: Record<string, string> = {
    perfect: '#FFD700',
    great: '#00FF00',
    good: '#00BFFF',
    miss: '#FF4444',
  };

  ctx.save();
  ctx.font = '16px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colors[judgment] || '#FFFFFF';
  ctx.fillText(
    judgment.toUpperCase() + '!',
    width / 2,
    hitZoneY - 40 + yOffset,
  );
  ctx.restore();
}
