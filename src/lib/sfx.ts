type SfxKind = "chime" | "gift" | "star" | "seal" | "tap";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === "suspended") {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Restrained synthesized winter chimes & tactile UI sounds.
 * Independently mutable; never creates a second background music track.
 */
export function playUiSfx(kind: SfxKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.connect(ctx.destination);

    if (kind === "tap") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
      master.gain.setValueAtTime(0.04, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(master);
      osc.start(now);
      osc.stop(now + 0.075);
      return;
    }

    if (kind === "seal") {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      master.gain.setValueAtTime(0.055, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(master);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    const notes =
      kind === "star"
        ? [659.25, 880, 1174.66]
        : kind === "gift"
          ? [523.25, 659.25, 783.99]
          : [587.33, 880];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = "sine";
      const start = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, start);
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(0.045, start + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.45);
      osc.connect(noteGain);
      noteGain.connect(master);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Never break UI interactions if WebAudio fails on restricted mobile browsers
  }
}
