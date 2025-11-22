import type { IInput } from '../interfaces/input';

export class Keyboard implements IInput {
  private keysPressed: boolean[];
  private keyMap: { [key: string]: number };
  private waitResolve: ((key: number) => void) | null = null;

  constructor() {
    this.keysPressed = new Array(16).fill(false);
    this.keyMap = {
      '1': 0x1,
      '2': 0x2,
      '3': 0x3,
      '4': 0xc,
      q: 0x4,
      w: 0x5,
      e: 0x6,
      r: 0xd,
      a: 0x7,
      s: 0x8,
      d: 0x9,
      f: 0xe,
      z: 0xa,
      x: 0x0,
      c: 0xb,
      v: 0xf,
    };

    window.addEventListener('keydown', this.onKeyDown.bind(this));
    window.addEventListener('keyup', this.onKeyUp.bind(this));
  }

  reset(): void {
    this.keysPressed.fill(false);
    this.waitResolve = null;
  }

  isKeyPressed(key: number): boolean {
    return this.keysPressed[key];
  }

  waitForKey(): Promise<number> {
    return new Promise((resolve) => {
      this.waitResolve = resolve;
    });
  }

  private onKeyDown(event: KeyboardEvent): void {
    const key = this.keyMap[event.key.toLowerCase()];
    if (key !== undefined) {
      this.keysPressed[key] = true;

      if (this.waitResolve) {
        this.waitResolve(key);
        this.waitResolve = null;
      }
    }
  }

  private onKeyUp(event: KeyboardEvent): void {
    const key = this.keyMap[event.key.toLowerCase()];
    if (key !== undefined) {
      this.keysPressed[key] = false;
    }
  }
}
