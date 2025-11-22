/**
 * Interface for CHIP-8 CPU
 */
export interface ICpu {
  /**
   * Resets CPU registers and state
   */
  reset(): void;

  /**
   * Executes a single CPU cycle
   */
  cycle(): void;

  /**
   * Updates timers based on delta time
   * @param deltaTime Time elapsed since last update in ms
   */
  updateTimers(deltaTime: number): void;
}
