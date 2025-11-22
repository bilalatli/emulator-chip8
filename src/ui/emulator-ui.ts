import { Chip8 } from '../core/chip8';

export class EmulatorUi {
  private chip8: Chip8;
  private romSelect: HTMLSelectElement;
  private fileInput: HTMLInputElement;
  private urlInput: HTMLInputElement;
  private loadUrlBtn: HTMLButtonElement;
  private playBtn: HTMLButtonElement;
  private resetBtn: HTMLButtonElement;
  private speedSelect: HTMLSelectElement;
  private volumeSlider: HTMLInputElement;
  private statusText: HTMLElement;

  constructor(chip8: Chip8) {
    this.chip8 = chip8;

    this.romSelect = document.getElementById('rom-select') as HTMLSelectElement;
    this.fileInput = document.getElementById('rom-file') as HTMLInputElement;
    this.urlInput = document.getElementById('rom-url-input') as HTMLInputElement;
    this.loadUrlBtn = document.getElementById('btn-load-url') as HTMLButtonElement;
    this.playBtn = document.getElementById('btn-play-pause') as HTMLButtonElement;
    this.resetBtn = document.getElementById('btn-reset') as HTMLButtonElement;
    this.speedSelect = document.getElementById('speed-select') as HTMLSelectElement;
    this.volumeSlider = document.getElementById('volume-slider') as HTMLInputElement;
    this.statusText = document.getElementById('status-text') as HTMLElement;

    this.updateButtonState(false); // Initial state
    this.initEventListeners();
  }

  private initEventListeners(): void {
    // ROM Selection
    this.romSelect.addEventListener('change', async (e) => {
      const url = (e.target as HTMLSelectElement).value;
      if (url) {
        await this.loadRomFromUrl(url);
        this.fileInput.value = ''; // Clear file input
        this.urlInput.value = '';
      }
    });

    // URL Load Button
    this.loadUrlBtn.addEventListener('click', async () => {
      const url = this.urlInput.value.trim();
      if (url) {
        await this.loadRomFromUrl(url);
        this.romSelect.value = '';
        this.fileInput.value = '';
      }
    });

    // File Input
    this.fileInput.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        this.loadLocalRom(file);
        this.romSelect.value = ''; // Clear preset select
        this.urlInput.value = '';
      }
    });

    // Play/Pause
    this.playBtn.addEventListener('click', () => {
      this.togglePlayPause();
    });

    // Reset
    this.resetBtn.addEventListener('click', () => {
      this.chip8.stop();
      this.chip8.reset();
      this.updateButtonState(false); // Reset to "Paused" state (ready to play)
      this.statusText.textContent = 'Reset';
    });

    // Speed
    this.speedSelect.addEventListener('change', (e) => {
      const speed = parseInt((e.target as HTMLSelectElement).value, 10);
      this.chip8.setSpeed(speed);
    });

    // Volume
    this.volumeSlider.addEventListener('input', (e) => {
      const volume = parseFloat((e.target as HTMLInputElement).value);
      this.chip8.setVolume(volume);
    });
  }

  private async loadRomFromUrl(url: string): Promise<void> {
    try {
      this.statusText.textContent = `Loading...`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to load ROM: ${response.statusText}`);

      const buffer = await response.arrayBuffer();
      const data = new Uint8Array(buffer);

      this.chip8.loadRom(data);
      this.statusText.textContent = `Loaded URL ROM`;
      this.updateButtonState(true); // Auto-play
    } catch (error) {
      console.error(error);
      this.statusText.textContent = 'Error loading ROM';
    }
  }

  private loadLocalRom(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const buffer = e.target.result as ArrayBuffer;
        const data = new Uint8Array(buffer);
        this.chip8.loadRom(data);
        this.statusText.textContent = `Loaded: ${file.name}`;
        this.updateButtonState(true); // Auto-play
      }
    };
    reader.readAsArrayBuffer(file);
  }

  private togglePlayPause(): void {
    this.chip8.togglePause();
    const isRunning = this.playBtn.classList.contains('running');
    this.updateButtonState(!isRunning);
  }

  private updateButtonState(isRunning: boolean): void {
    if (isRunning) {
      this.playBtn.textContent = 'Pause';
      this.playBtn.classList.remove('paused');
      this.playBtn.classList.add('running');
    } else {
      this.playBtn.textContent = 'Play';
      this.playBtn.classList.remove('running');
      this.playBtn.classList.add('paused');
    }
  }
}
