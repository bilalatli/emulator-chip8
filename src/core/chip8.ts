import { Cpu } from './hardware/cpu';
import { Memory } from './hardware/memory';
import { Display } from './hardware/display';
import { Keyboard } from './hardware/keyboard';
import { Sound } from './hardware/sound';
import { CanvasRenderer } from './hardware/canvas-renderer';

export class Chip8 {
  public cpu: Cpu;
  public memory: Memory;
  public display: Display;
  public keyboard: Keyboard;
  public sound: Sound;
  public renderer: CanvasRenderer;

  private animationId: number = 0;
  private lastTime: number = 0;
  private speed: number = 700; // Instructions per second (Normal)
  private isPaused: boolean = false;
  private isRunning: boolean = false;
  private accumulator: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new CanvasRenderer(canvas);
    this.display = new Display(this.renderer);
    this.memory = new Memory();
    this.keyboard = new Keyboard();
    this.sound = new Sound();
    this.cpu = new Cpu(this.memory, this.display, this.keyboard, this.sound);
  }

  loadRom(data: Uint8Array): void {
    this.stop();
    this.reset();
    this.memory.loadRom(data);
    this.start();
  }

  reset(): void {
    this.cpu.reset();
    this.memory.reset();
    this.display.reset();
    this.keyboard.reset();
    this.accumulator = 0;
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
    this.sound.stop();
  }

  togglePause(): void {
    this.isPaused = !this.isPaused;
    if (!this.isPaused) {
      this.lastTime = performance.now();
      this.loop();
    } else {
      cancelAnimationFrame(this.animationId);
      this.sound.stop();
    }
  }

  setSpeed(hz: number): void {
    this.speed = hz;
  }

  setVolume(volume: number): void {
    this.sound.setVolume(volume);
  }

  private loop = (currentTime: number = performance.now()) => {
    if (!this.isRunning || this.isPaused) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Update Timers (60Hz)

    // CPU Cycles
    if (this.speed > 0) {
      this.accumulator += deltaTime;
      const cycleTime = 1000 / this.speed;

      while (this.accumulator >= cycleTime) {
        this.cpu.cycle();
        this.accumulator -= cycleTime;
      }
    } else {
      // "Unlimited" or very fast - just run a bunch per frame
      for (let i = 0; i < 100; i++) this.cpu.cycle();
    }

    this.updateTimers(deltaTime);

    this.display.render();

    this.animationId = requestAnimationFrame(this.loop);
  };

  private timerAccumulator: number = 0;
  private updateTimers(deltaTime: number): void {
    this.timerAccumulator += deltaTime;
    const timerStep = 1000 / 60;
    while (this.timerAccumulator >= timerStep) {
      this.cpu.updateTimers(timerStep);
      this.timerAccumulator -= timerStep;
    }
  }
}
