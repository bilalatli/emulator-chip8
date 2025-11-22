import type { IMemory } from '../interfaces/memory';
import { SYSTEM_CONSTANTS, FONT_SET } from '../../utils/constants';

export class Memory implements IMemory {
  private memory: Uint8Array;

  constructor() {
    this.memory = new Uint8Array(SYSTEM_CONSTANTS.MEMORY_SIZE);
    this.reset();
  }

  reset(): void {
    this.memory.fill(0);
    // Load font set into memory
    for (let i = 0; i < FONT_SET.length; i++) {
      this.memory[SYSTEM_CONSTANTS.FONT_START + i] = FONT_SET[i];
    }
  }

  read(address: number): number {
    return this.memory[address] || 0;
  }

  write(address: number, value: number): void {
    // Prevent writing to interpreter reserved space (0x000 - 0x1FF)
    // Although some programs might try, it's generally safe to allow it for flexibility,
    // but strictly speaking, it's reserved. We'll allow it but maybe warn if needed.
    // For now, just write.
    this.memory[address] = value & 0xff;
  }

  readWord(address: number): number {
    const high = this.memory[address] << 8;
    const low = this.memory[address + 1];
    return high | low;
  }

  loadRom(data: Uint8Array): void {
    // Clear program space before loading
    for (let i = SYSTEM_CONSTANTS.PROGRAM_START; i < SYSTEM_CONSTANTS.MEMORY_SIZE; i++) {
      this.memory[i] = 0;
    }

    // Load new ROM
    for (let i = 0; i < data.length; i++) {
      if (SYSTEM_CONSTANTS.PROGRAM_START + i < SYSTEM_CONSTANTS.MEMORY_SIZE) {
        this.memory[SYSTEM_CONSTANTS.PROGRAM_START + i] = data[i];
      }
    }
  }
}
