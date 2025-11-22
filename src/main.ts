import './ui/styles.css';
import { Chip8 } from './core/chip8';
import { EmulatorUi } from './ui/emulator-ui';

const canvas = document.getElementById('display') as HTMLCanvasElement;
const chip8 = new Chip8(canvas);
const ui = new EmulatorUi(chip8);

// Expose chip8 for debugging
(window as any).chip8 = chip8;
(window as any).ui = ui;
