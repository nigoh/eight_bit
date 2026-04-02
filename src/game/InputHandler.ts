import { LANE_KEYS } from '../constants';

type HitCallback = (lane: number, time: number) => void;

export class InputHandler {
  private callback: HitCallback | null = null;
  private lastKeyTime: Map<string, number> = new Map();
  private readonly debounceMs = 50;
  private boundHandler: ((e: KeyboardEvent) => void) | null = null;

  start(callback: HitCallback): void {
    this.callback = callback;
    this.lastKeyTime.clear();

    this.boundHandler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const laneIndex = (LANE_KEYS as readonly string[]).indexOf(key);
      if (laneIndex < 0) return;

      e.preventDefault();

      // Debounce
      const now = performance.now();
      const lastTime = this.lastKeyTime.get(key) || 0;
      if (now - lastTime < this.debounceMs) return;
      this.lastKeyTime.set(key, now);

      this.callback?.(laneIndex, 0); // time offset will be calculated by caller
    };

    window.addEventListener('keydown', this.boundHandler);
  }

  stop(): void {
    if (this.boundHandler) {
      window.removeEventListener('keydown', this.boundHandler);
      this.boundHandler = null;
    }
    this.callback = null;
  }
}
