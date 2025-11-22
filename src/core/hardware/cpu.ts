import type { ICpu } from '../interfaces/cpu';
import type { IMemory } from '../interfaces/memory';
import type { IDisplay } from '../interfaces/display';
import type { IInput } from '../interfaces/input';
import type { ISound } from '../interfaces/sound';
import { SYSTEM_CONSTANTS } from '../../utils/constants';

export class Cpu implements ICpu {
  private memory: IMemory;
  private display: IDisplay;
  private input: IInput;
  private sound: ISound;

  // Registers
  private v: Uint8Array; // V0-VF
  private i: number; // Index register
  private pc: number; // Program Counter
  private sp: number; // Stack Pointer
  private stack: Uint16Array; // Stack
  private dt: number; // Delay Timer
  private st: number; // Sound Timer

  private paused: boolean = false;

  constructor(memory: IMemory, display: IDisplay, input: IInput, sound: ISound) {
    this.memory = memory;
    this.display = display;
    this.input = input;
    this.sound = sound;

    this.v = new Uint8Array(SYSTEM_CONSTANTS.REGISTER_COUNT);
    this.i = 0;
    this.pc = SYSTEM_CONSTANTS.PROGRAM_START;
    this.sp = 0;
    this.stack = new Uint16Array(SYSTEM_CONSTANTS.STACK_SIZE);
    this.dt = 0;
    this.st = 0;
  }

  reset(): void {
    this.v.fill(0);
    this.i = 0;
    this.pc = SYSTEM_CONSTANTS.PROGRAM_START;
    this.sp = 0;
    this.stack.fill(0);
    this.dt = 0;
    this.st = 0;
    this.paused = false;
  }

  cycle(): void {
    if (this.paused) return;

    // Fetch
    const opcode = this.memory.readWord(this.pc);
    this.pc += 2;

    // Decode & Execute
    this.execute(opcode);
  }

  updateTimers(_deltaTime: number): void {
    // Timers decrement at 60Hz

    if (this.dt > 0) this.dt--;
    if (this.st > 0) {
      this.st--;
      this.sound.play();
    } else {
      this.sound.stop();
    }
  }

  private execute(opcode: number): void {
    const x = (opcode & 0x0f00) >> 8;
    const y = (opcode & 0x00f0) >> 4;
    const n = opcode & 0x000f;
    const nn = opcode & 0x00ff;
    const nnn = opcode & 0x0fff;

    switch (opcode & 0xf000) {
      case 0x0000:
        if (opcode === 0x00e0) {
          // CLS
          this.display.clear();
        } else if (opcode === 0x00ee) {
          // RET
          this.sp--;
          this.pc = this.stack[this.sp];
        }
        break;
      case 0x1000: // JP addr
        this.pc = nnn;
        break;
      case 0x2000: // CALL addr
        this.stack[this.sp] = this.pc;
        this.sp++;
        this.pc = nnn;
        break;
      case 0x3000: // SE Vx, byte
        if (this.v[x] === nn) this.pc += 2;
        break;
      case 0x4000: // SNE Vx, byte
        if (this.v[x] !== nn) this.pc += 2;
        break;
      case 0x5000: // SE Vx, Vy
        if (this.v[x] === this.v[y]) this.pc += 2;
        break;
      case 0x6000: // LD Vx, byte
        this.v[x] = nn;
        break;
      case 0x7000: // ADD Vx, byte
        this.v[x] += nn;
        break;
      case 0x8000:
        switch (n) {
          case 0x0: // LD Vx, Vy
            this.v[x] = this.v[y];
            break;
          case 0x1: // OR Vx, Vy
            this.v[x] |= this.v[y];
            break;
          case 0x2: // AND Vx, Vy
            this.v[x] &= this.v[y];
            break;
          case 0x3: // XOR Vx, Vy
            this.v[x] ^= this.v[y];
            break;
          case 0x4: {
            // ADD Vx, Vy
            const sum = this.v[x] + this.v[y];
            this.v[0xf] = sum > 0xff ? 1 : 0;
            this.v[x] = sum & 0xff;
            break;
          }
          case 0x5: // SUB Vx, Vy
            this.v[0xf] = this.v[x] > this.v[y] ? 1 : 0;
            this.v[x] -= this.v[y];
            break;
          case 0x6: // SHR Vx {, Vy}
            this.v[0xf] = this.v[x] & 0x1;
            this.v[x] >>= 1;
            break;
          case 0x7: // SUBN Vx, Vy
            this.v[0xf] = this.v[y] > this.v[x] ? 1 : 0;
            this.v[x] = this.v[y] - this.v[x];
            break;
          case 0xe: // SHL Vx {, Vy}
            this.v[0xf] = (this.v[x] & 0x80) >> 7;
            this.v[x] <<= 1;
            break;
        }
        break;
      case 0x9000: // SNE Vx, Vy
        if (this.v[x] !== this.v[y]) this.pc += 2;
        break;
      case 0xa000: // LD I, addr
        this.i = nnn;
        break;
      case 0xb000: // JP V0, addr
        this.pc = nnn + this.v[0];
        break;
      case 0xc000: // RND Vx, byte
        this.v[x] = Math.floor(Math.random() * 256) & nn;
        break;
      case 0xd000: // DRW Vx, Vy, nibble
        this.v[0xf] = 0;
        for (let row = 0; row < n; row++) {
          const spriteByte = this.memory.read(this.i + row);
          for (let col = 0; col < 8; col++) {
            if ((spriteByte & (0x80 >> col)) !== 0) {
              if (this.display.setPixel(this.v[x] + col, this.v[y] + row)) {
                this.v[0xf] = 1;
              }
            }
          }
        }
        break;
      case 0xe000:
        if (nn === 0x9e) {
          // SKP Vx
          if (this.input.isKeyPressed(this.v[x])) this.pc += 2;
        } else if (nn === 0xa1) {
          // SKNP Vx
          if (!this.input.isKeyPressed(this.v[x])) this.pc += 2;
        }
        break;
      case 0xf000:
        switch (nn) {
          case 0x07: // LD Vx, DT
            this.v[x] = this.dt;
            break;
          case 0x0a: // LD Vx, K
            this.paused = true;
            this.input.waitForKey().then((key) => {
              this.v[x] = key;
              this.paused = false;
            });
            break;
          case 0x15: // LD DT, Vx
            this.dt = this.v[x];
            break;
          case 0x18: // LD ST, Vx
            this.st = this.v[x];
            break;
          case 0x1e: // ADD I, Vx
            this.i += this.v[x];
            break;
          case 0x29: // LD F, Vx
            this.i = SYSTEM_CONSTANTS.FONT_START + this.v[x] * 5;
            break;
          case 0x33: // LD B, Vx
            this.memory.write(this.i, Math.floor(this.v[x] / 100));
            this.memory.write(this.i + 1, Math.floor((this.v[x] % 100) / 10));
            this.memory.write(this.i + 2, this.v[x] % 10);
            break;
          case 0x55: // LD [I], Vx
            for (let k = 0; k <= x; k++) {
              this.memory.write(this.i + k, this.v[k]);
            }
            break;
          case 0x65: // LD Vx, [I]
            for (let k = 0; k <= x; k++) {
              this.v[k] = this.memory.read(this.i + k);
            }
            break;
        }
        break;
      default:
        console.warn(`Unknown opcode: ${opcode.toString(16)}`);
    }
  }
}
