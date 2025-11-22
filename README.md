# CHIP-8 Emulator

This is a CHIP-8 emulator I wrote in TypeScript. It runs in the browser using HTML5 Canvas and the Web Audio API.

I built this project to practice strict Object-Oriented Programming (OOP) principles and to understand how emulators work at a low level. Every component (CPU, Memory, Display, etc.) is modular and separated into its own class.

## Features

- **Play Games**: You can load ROMs from a URL, upload a file from your computer, or pick one of the presets (Tetris, Pong, Brix, Invaders, Soccer).
- **Controls**:
  - **Speed**: You can adjust the CPU speed from very slow (for debugging) to unlimited.
  - **Pause/Resume**: Stop the action whenever you want.
  - **Volume**: Adjust the buzzer volume.
- **Tech**: It uses a delta-time loop so the game speed stays consistent, regardless of your monitor's refresh rate.

## How to Run

1. **Clone and Install**:

   ```bash
   git clone git@github.com:bilalatli/emulator-chip8.git
   cd emulator-chip8
   npm install
   ```
2. **Start Dev Server**:

   ```bash
   npm run dev
   ```

   Then open the link in your browser (usually `http://localhost:5173`).
3. **Build**:

   ```bash
   npm run build
   ```

## Controls (Keypad)

The original CHIP-8 had a hex keypad. I've mapped it to the left side of a standard keyboard:


| 1 | 2 | 3 | 4 |
| - | - | - | - |
| Q | W | E | R |
| A | S | D | F |
| Z | X | C | V |

* `1-4` maps to `1, 2, 3, C`
* `Q-R` maps to `4, 5, 6, D`
* `A-F` maps to `7, 8, 9, E`
* `Z-V` maps to `A, 0, B, F`

## License

MIT
