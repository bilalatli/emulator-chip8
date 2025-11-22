import type { IDisplay, IRenderer } from '../interfaces/display';
import { SYSTEM_CONSTANTS } from '../../utils/constants';

export class Display implements IDisplay {
  private buffer: number[];
  private renderer: IRenderer;
  private width: number;
  private height: number;

  constructor(renderer: IRenderer) {
    this.width = SYSTEM_CONSTANTS.DISPLAY_WIDTH;
    this.height = SYSTEM_CONSTANTS.DISPLAY_HEIGHT;
    this.buffer = new Array(this.width * this.height).fill(0);
    this.renderer = renderer;
  }

  reset(): void {
    this.clear();
  }

  clear(): void {
    this.buffer.fill(0);
    this.renderer.clear();
  }

  setPixel(x: number, y: number): boolean {
    // Wrap around logic
    if (x >= this.width) x %= this.width;
    else if (x < 0) x += this.width;

    if (y >= this.height) y %= this.height;
    else if (y < 0) y += this.height;

    const index = x + y * this.width;
    this.buffer[index] ^= 1;

    // Return true if pixel was erased (collision)
    return !this.buffer[index];
  }

  render(): void {
    this.renderer.draw(this.buffer);
  }
}
