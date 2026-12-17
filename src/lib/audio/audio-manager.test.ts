import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { JimhaAudioManager, isTauriEnvironment } from './audio-manager';

interface RecordedIpcCall {
  cmd: string;
  args: unknown;
}

interface StartedSourceRecord {
  buffer: AudioBuffer | null;
  started: boolean;
}

class FakeAudioContext {
  public sampleRate = 44100;
  public currentTime = 0;
  public state: AudioContextState = 'suspended';
  public destination = {} as AudioDestinationNode;
  public createdGains: Array<{ values: number[]; connected: boolean }> = [];
  public createdBuffers: AudioBuffer[] = [];
  public startedSources: StartedSourceRecord[] = [];

  public async resume(): Promise<void> {
    this.state = 'running';
  }

  public async close(): Promise<void> {
    this.state = 'closed';
  }

  public createGain(): GainNode {
    const record = { values: [] as number[], connected: false };
    this.createdGains.push(record);
    return {
      gain: {
        setValueAtTime: (val: number) => {
          record.values.push(val);
        },
        setTargetAtTime: (val: number) => {
          record.values.push(val);
        },
      },
      connect: () => {
        record.connected = true;
      },
      disconnect: () => {
        record.connected = false;
      },
    } as unknown as GainNode;
  }

  public createBiquadFilter(): BiquadFilterNode {
    return {
      type: 'lowpass',
      frequency: {
        setValueAtTime: () => {},
        setTargetAtTime: () => {},
      },
      Q: {
        setValueAtTime: () => {},
      },
      connect: () => {},
      disconnect: () => {},
    } as unknown as BiquadFilterNode;
  }

  public createOscillator(): OscillatorNode {
    return {
      type: 'sine',
      frequency: {
        setValueAtTime: () => {},
      },
      connect: () => {},
      start: () => {},
      stop: () => {},
      disconnect: () => {},
    } as unknown as OscillatorNode;
  }

  public createBuffer(channels: number, length: number, sampleRate: number): AudioBuffer {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    const buffer = {
      numberOfChannels: channels,
      length,
      sampleRate,
      getChannelData: (ch: number) => data[ch] ?? new Float32Array(length),
    } as unknown as AudioBuffer;
    this.createdBuffers.push(buffer);
    return buffer;
  }

  public createBufferSource(): AudioBufferSourceNode {
    const record: StartedSourceRecord = { buffer: null, started: false };
    const source = {
      set buffer(val: AudioBuffer | null) {
        record.buffer = val;
      },
      get buffer() {
        return record.buffer;
      },
      connect: () => {},
      start: () => {
        record.started = true;
        this.startedSources.push(record);
      },
    };
    return source as unknown as AudioBufferSourceNode;
  }
}

describe('JimhaAudioManager Single-Sink Dispatch Contract', () => {
  const win = window as unknown as {
    __TAURI_INTERNALS__?: {
      invoke?: (cmd: string, args?: unknown) => Promise<unknown>;
    };
    AudioContext?: typeof AudioContext;
  };
  let originalAudioContext: typeof AudioContext | undefined;

  beforeEach(() => {
    originalAudioContext = win.AudioContext;
    delete win.__TAURI_INTERNALS__;
  });

  afterEach(() => {
    delete win.__TAURI_INTERNALS__;
    if (originalAudioContext !== undefined) {
      win.AudioContext = originalAudioContext;
    } else {
      delete win.AudioContext;
    }
  });

  it('detects Tauri environment and tracks active instrument state', () => {
    const manager = new JimhaAudioManager();
    expect(manager.getInstrument()).toBe('celesta');
    manager.setInstrument('piano');
    expect(manager.getInstrument()).toBe('piano');

    expect(isTauriEnvironment()).toBe(false);
    win.__TAURI_INTERNALS__ = { invoke: async () => undefined };
    expect(isTauriEnvironment()).toBe(true);
  });

  const installFakeAudioContext = (): FakeAudioContext => {
    const fakeCtx = new FakeAudioContext();
    win.AudioContext = function FakeAudioContextCtor() {
      return fakeCtx as unknown as AudioContext;
    } as unknown as typeof AudioContext;
    return fakeCtx;
  };

  it('in browser environment, unlocks Web Audio, caches chimes, and plays key and chord buffers', async () => {
    const fakeCtx = installFakeAudioContext();

    const manager = new JimhaAudioManager();
    const unlocked = await manager.unlock();
    expect(unlocked).toBe(true);
    expect(fakeCtx.state).toBe('running');
    expect(fakeCtx.createdGains[0]?.values[0]).toBe(0.8);
    expect(fakeCtx.createdBuffers.length).toBe(11);

    const selection = manager.playKey('A');
    expect(selection).toBeDefined();
    expect(selection.frequency).toBeGreaterThan(0);
    expect(fakeCtx.startedSources.length).toBe(1);
    expect(fakeCtx.startedSources[0]?.started).toBe(true);
    const leftChannel = fakeCtx.startedSources[0]?.buffer?.getChannelData(0);
    expect(leftChannel?.some((sample) => sample !== 0)).toBe(true);

    manager.playChord([0, 2, 4]);
    expect(fakeCtx.startedSources.length).toBe(4);

    await manager.close();
    expect(fakeCtx.state).toBe('closed');
  });

  const createIpcHarness = () => {
    const ipcCalls: RecordedIpcCall[] = [];
    let notify: (() => void) | null = null;
    win.__TAURI_INTERNALS__ = {
      invoke: async (cmd: string, args?: unknown) => {
        ipcCalls.push({ cmd, args });
        notify?.();
        notify = null;
        return undefined;
      },
    };
    const waitForIpcCount = async (expectedCount: number): Promise<void> => {
      while (ipcCalls.length < expectedCount) {
        await new Promise<void>((resolve) => {
          notify = resolve;
        });
      }
    };
    return { ipcCalls, waitForIpcCount };
  };

  it('in Tauri environment, dispatches playKey to native IPC and suppresses Web Audio', async () => {
    const { ipcCalls, waitForIpcCount } = createIpcHarness();
    const fakeCtx = installFakeAudioContext();

    const manager = new JimhaAudioManager();
    expect(await manager.unlock()).toBe(true);

    const selection = manager.playKey('B');
    await waitForIpcCount(1);

    expect(selection).toBeDefined();
    expect(selection.frequency).toBeGreaterThan(0);
    expect(fakeCtx.startedSources.length).toBe(0);
    expect(ipcCalls).toEqual([{ cmd: 'audio_play_key', args: { key: 'B' } }]);

    await manager.close();
  });

  it('in Tauri environment, suppresses Web Audio for instrument, chords, fanfare, startup, and sticker taps', async () => {
    const { ipcCalls, waitForIpcCount } = createIpcHarness();
    const fakeCtx = installFakeAudioContext();

    const manager = new JimhaAudioManager();
    expect(await manager.unlock()).toBe(true);

    manager.setInstrument('marimba');
    manager.playChord([0, 3, 5]);
    manager.playStartupChime();
    manager.playCelebrationFanfare();
    manager.playStickerTapSound(2);
    await waitForIpcCount(5);

    expect(manager.getInstrument()).toBe('marimba');
    expect(fakeCtx.startedSources.length).toBe(0);
    expect(ipcCalls.map((call) => call.cmd)).toEqual([
      'audio_set_instrument',
      'audio_play_chord',
      'audio_play_startup',
      'audio_play_fanfare',
      'audio_play_chime_index',
    ]);
    expect(ipcCalls[0]?.args).toEqual({ instrument: 'marimba' });
    expect(ipcCalls[4]?.args).toEqual({ index: 7 });

    await manager.close();
  });
});
