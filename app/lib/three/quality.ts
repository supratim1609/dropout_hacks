/** Starting quality for a 3D scene, then a governor that trades resolution for a steady frame rate. */
export const pickQuality = (compact: boolean) => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || !!nav.connection?.saveData;
    return {
        ratio: Math.min(window.devicePixelRatio || 1, compact ? (weak ? 0.9 : 1.15) : weak ? 0.9 : 1.25),
        samples: weak ? 0 : 2,
        /** Most pixels a frame may shade. The printed, dotted look hides the difference on large screens. */
        budget: compact ? 0.75e6 : weak ? 0.9e6 : 1.9e6,
    };
};

export type Quality = ReturnType<typeof pickQuality>;

export class Governor {
    private average = 12;
    private wait = 0;
    private scale = 1;

    constructor(private quality: Quality) {}

    ratioFor(w: number, h: number) {
        return Math.min(this.quality.ratio, Math.sqrt(this.quality.budget / Math.max(1, w * h))) * this.scale;
    }

    /** Feed it every frame time; true means the resolution has just changed. */
    sample(ms: number) {
        if (ms > 120) return false; // a tab switch or one-off hitch says nothing about the GPU
        this.average += (ms - this.average) * 0.06;
        this.wait -= ms;
        if (this.wait > 0 || this.average < 18.5 || this.scale <= 0.55) return false;
        this.scale = Math.max(0.55, this.scale * 0.84);
        this.average = 14;
        this.wait = 700;
        return true;
    }
}
