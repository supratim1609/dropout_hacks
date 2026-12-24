/** Starting quality for a 3D scene. The scenes lower the resolution further if frames still run long. */
export const pickQuality = (compact: boolean) => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || !!nav.connection?.saveData;
    const cap = compact ? (weak ? 0.9 : 1.2) : weak ? 1 : 1.5;
    return { ratio: Math.min(window.devicePixelRatio || 1, cap), samples: weak ? 0 : compact ? 2 : 4, floor: compact ? 0.6 : 0.7 };
};
