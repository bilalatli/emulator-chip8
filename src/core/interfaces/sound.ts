/**
 * Interface for Sound system
 */
export interface ISound {
  /**
   * Starts playing the tone
   */
  play(): void;

  /**
   * Stops playing the tone
   */
  stop(): void;

  /**
   * Sets the volume
   * @param volume 0.0 to 1.0
   */
  setVolume(volume: number): void;
}
