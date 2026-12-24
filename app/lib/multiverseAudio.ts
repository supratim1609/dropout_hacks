/**
 * Web Audio API synthesized sound generator for Dropout Hacks Multiverse
 * Zero external assets, 0kb latency, 100% reliable in modern browsers.
 */

class MultiverseSoundEngine {
    private ctx: AudioContext | null = null;
    private isMuted: boolean = false;

    private getContext(): AudioContext | null {
        if (typeof window === "undefined") return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    public setMuted(muted: boolean) {
        this.isMuted = muted;
    }

    public getMuted(): boolean {
        return this.isMuted;
    }

    /**
     * Subtle cyber-click for UI buttons
     */
    public playClick() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx) return;

        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.04);

            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        } catch {
            // Ignore audio context errors
        }
    }

    /**
     * Web Shooter "THWIP" sound effect
     */
    public playThwip() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx) return;

        try {
            const now = ctx.currentTime;
            // Noise buffer for the air whoosh
            const bufferSize = ctx.sampleRate * 0.12;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(1200, now);
            filter.frequency.exponentialRampToValueAtTime(4000, now + 0.06);
            filter.frequency.exponentialRampToValueAtTime(800, now + 0.12);
            filter.Q.value = 3;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            noise.start(now);
            noise.stop(now + 0.13);
        } catch {
            // Ignore
        }
    }

    /**
     * Dimension shift sounds tailored to each multiverse world
     */
    public playDimensionShift(dimensionId: string) {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx) return;

        const now = ctx.currentTime;

        try {
            // Base dimensional tear sweep
            const sweepOsc = ctx.createOscillator();
            const sweepGain = ctx.createGain();
            sweepOsc.type = "sawtooth";
            sweepOsc.frequency.setValueAtTime(150, now);
            sweepOsc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
            sweepOsc.frequency.exponentialRampToValueAtTime(80, now + 0.35);

            sweepGain.gain.setValueAtTime(0.12, now);
            sweepGain.gain.exponentialRampToValueAtTime(0.005, now + 0.35);

            sweepOsc.connect(sweepGain);
            sweepGain.connect(ctx.destination);
            sweepOsc.start(now);
            sweepOsc.stop(now + 0.36);

            // Dimensional signature sound
            if (dimensionId === "earth-1610") {
                // Venom Zap - Electric buzz
                const zap = ctx.createOscillator();
                const zapGain = ctx.createGain();
                zap.type = "square";
                zap.frequency.setValueAtTime(60, now + 0.05);
                zap.frequency.linearRampToValueAtTime(880, now + 0.15);
                zap.frequency.linearRampToValueAtTime(120, now + 0.25);
                zapGain.gain.setValueAtTime(0.08, now + 0.05);
                zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                zap.connect(zapGain);
                zapGain.connect(ctx.destination);
                zap.start(now + 0.05);
                zap.stop(now + 0.3);
            } else if (dimensionId === "earth-65") {
                // Gwen - Ethereal chord shimmer
                [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(freq, now + idx * 0.03);
                    g.gain.setValueAtTime(0.05, now + idx * 0.03);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(now + idx * 0.03);
                    osc.stop(now + 0.45);
                });
            } else if (dimensionId === "earth-138") {
                // Spider-Punk - Distorted power chord
                [110, 164.81, 220].forEach((freq) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(freq, now);
                    g.gain.setValueAtTime(0.07, now);
                    g.gain.exponentialRampToValueAtTime(0.005, now + 0.35);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.36);
                });
            } else if (dimensionId === "earth-42") {
                // Prowler - Low menacing brass swell
                const prowler = ctx.createOscillator();
                const pGain = ctx.createGain();
                prowler.type = "triangle";
                prowler.frequency.setValueAtTime(55, now);
                prowler.frequency.linearRampToValueAtTime(110, now + 0.15);
                prowler.frequency.exponentialRampToValueAtTime(45, now + 0.4);
                pGain.gain.setValueAtTime(0.18, now);
                pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
                prowler.connect(pGain);
                pGain.connect(ctx.destination);
                prowler.start(now);
                prowler.stop(now + 0.46);
            }
        } catch {
            // Ignore
        }
    }
}

export const multiverseAudio = new MultiverseSoundEngine();
