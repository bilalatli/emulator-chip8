import type { IRenderer } from '../interfaces/display';
import { SYSTEM_CONSTANTS } from '../../utils/constants';

export class CanvasRenderer implements IRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scale: number;
  private width: number;
  private height: number;
  private backColor: string;
  private foreColor: string;

  constructor(
    canvas: HTMLCanvasElement,
    scale: number = 10,
    backColor: string = '#000',
    foreColor: string = '#33ff66'
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.scale = scale;
    this.width = SYSTEM_CONSTANTS.DISPLAY_WIDTH;
    this.height = SYSTEM_CONSTANTS.DISPLAY_HEIGHT;
    this.backColor = backColor;
    this.foreColor = foreColor;

    this.updateCanvasSize();
  }

  private updateCanvasSize(): void {
    this.canvas.width = this.width * this.scale;
    this.canvas.height = this.height * this.scale;
  }

  setScale(scale: number): void {
    this.scale = scale;
    this.updateCanvasSize();
    this.clear(); // Re-render needed usually, but clear for now
  }

  clear(): void {
    this.ctx.fillStyle = this.backColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(buffer: number[]): void {
    // Clear screen first (or just redraw changed pixels? Clearing is safer for now)
    this.clear();

    this.ctx.fillStyle = this.foreColor;
    for (let i = 0; i < buffer.length; i++) {
      if (buffer[i]) {
        const x = (i % this.width) * this.scale;
        const y = Math.floor(i / this.width) * this.scale;
        this.ctx.fillRect(x, y, this.scale, this.scale);
      }
    }
  }
}
