/**
 * Interface for Input handling
 */
export interface IInput {
  /**
   * Resets key states
   */
  reset(): void;

  /**
   * Checks if a specific key is currently pressed
   * @param key Key index (0-F)
   */
  isKeyPressed(key: number): boolean;

  /**
   * Waits for a key press and returns the key index
   * Used for FX0A instruction
   */
  waitForKey(): Promise<number>;
}
