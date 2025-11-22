/**
 * Interface for CHIP-8 Memory
 */
export interface IMemory {
  /**
   * Resets memory to initial state
   */
  reset(): void;

  /**
   * Reads a byte (8-bit) from the specified address
   * @param address Memory address (0-4095)
   */
  read(address: number): number;

  /**
   * Writes a byte (8-bit) to the specified address
   * @param address Memory address (0-4095)
   * @param value 8-bit value
   */
  write(address: number, value: number): void;

  /**
   * Reads a word (16-bit) from the specified address
   * @param address Memory address
   */
  readWord(address: number): number;

  /**
   * Loads a ROM into memory starting at 0x200
   * @param data Uint8Array containing ROM data
   */
  loadRom(data: Uint8Array): void;
}
