/**
 * Interface for the Display system
 */
export interface IDisplay {
  /**
   * Resets display buffer
   */
  reset(): void;

  /**
   * Clears the display
   */
  clear(): void;

  /**
   * Toggles a pixel at (x, y)
   * @param x X coordinate (0-63)
   * @param y Y coordinate (0-31)
   * @returns True if a pixel was erased (collision), false otherwise
   */
  setPixel(x: number, y: number): boolean;

  /**
   * Renders the current buffer using the attached renderer
   */
  render(): void;
}

/**
 * Interface for the Rendering Strategy
 */
export interface IRenderer {
  /**
   * Clears the visual output
   */
  clear(): void;

  /**
   * Draws the frame buffer to the screen
   * @param buffer 64x32 boolean array or similar representation
   */
  draw(buffer: number[]): void;

  /**
   * Sets the scale factor for rendering
   * @param scale Scale multiplier
   */
  setScale(scale: number): void;
}
