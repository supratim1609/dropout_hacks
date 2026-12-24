/** A spider web you can pull about: point masses, springs between them, and a weak pull back to where each belongs. */
export interface Knot { x: number; y: number; px: number; py: number; hx: number; hy: number; fixed: boolean }
interface Strand { a: Knot; b: Knot; rest: number }

export interface Catch extends Knot {
    ties: Strand[];
    /** Seconds left hanging by one thread after being pulled off the web; 0 while caught */
    loose: number;
    /** Where that thread is fixed, and its length */
    hook: { x: number; y: number; length: number };
    held: { x: number; y: number } | null;
    /** Not in the web yet: 0 to 1 along its throw */
    flight: number;
    from: { x: number; y: number };
    tilt: number;
    spin: number;
    squash: number;
}

const STEP = 1 / 90;
const SPOKES = 22;
const RINGS = 9;
const LOOSE_SECONDS = 3.4;

const knot = (x: number, y: number, fixed = false): Knot => ({ x, y, px: x, py: y, hx: x, hy: y, fixed });
const tie = (a: Knot, b: Knot, slack = 1): Strand => ({ a, b, rest: Math.hypot(a.x - b.x, a.y - b.y) * slack });

export class Web {
    rings: Knot[][] = [];
    hub: Knot;
    catches: Catch[] = [];
    private strands: Strand[] = [];
    private spare = 0;
    private clock = 0;
    /** Told when somebody is torn off */
    onSnap?: (c: Catch) => void;
    onLand?: (c: Catch) => void;

    constructor(readonly w: number, readonly h: number, spots: { x: number; y: number }[]) {
        const cx = w * 0.5, cy = h * 0.47;
        this.hub = knot(cx, cy);
        for (let r = 1; r <= RINGS; r++) {
            const ring: Knot[] = [];
            for (let s = 0; s < SPOKES; s++) {
                // A hand-made web: spokes and rings are never quite even
                const angle = ((s + Math.sin(s * 12.9) * 0.22) / SPOKES) * Math.PI * 2;
                const reach = Math.pow(r / RINGS, 1.1) * (1 + Math.sin(s * 7.3 + r * 2.1) * 0.03);
                ring.push(knot(cx + Math.cos(angle) * w * 0.78 * reach, cy + Math.sin(angle) * h * 0.82 * reach, r === RINGS));
            }
            this.rings.push(ring);
        }
        this.rings.forEach((ring, r) => ring.forEach((k, s) => {
            this.strands.push(tie(k, r ? this.rings[r - 1][s] : this.hub, 0.97), tie(k, ring[(s + 1) % SPOKES], 0.97));
        }));
        const loose = this.rings.slice(0, -1).flat();
        this.catches = spots.map((spot, i) => {
            const c = { ...knot(spot.x, spot.y), loose: 0, hook: { x: 0, y: 0, length: 0 }, held: null, flight: 1, from: { x: 0, y: 0 }, tilt: ((i * 37) % 13) - 6, spin: 0, squash: 0, ties: [] } as Catch;
            // Held by the nearest knot in each direction, so it is strung from all sides
            for (let q = 0; q < 5; q++) {
                let best: Knot | null = null, score = Infinity;
                for (const k of loose) {
                    const dx = k.x - c.x, dy = k.y - c.y, d = Math.hypot(dx, dy);
                    let off = Math.abs(Math.atan2(dy, dx) - ((q / 5) * Math.PI * 2 - Math.PI + 0.3));
                    if (off > Math.PI) off = Math.PI * 2 - off;
                    if (off < 0.63 && d > w * 0.025 && d < score) { score = d; best = k; }
                }
                if (best) c.ties.push(tie(c, best));
            }
            return c;
        });
    }

    /** Push everything near a point */
    blast(x: number, y: number, radius: number, power: number) {
        for (const k of [...this.rings.flat(), ...this.catches]) {
            if (k.fixed) continue;
            const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy) || 1;
            if (d > radius) continue;
            const f = (1 - d / radius) * power;
            k.px -= (dx / d) * f;
            k.py -= (dy / d) * f;
        }
    }

    /** Drag strands along with a moving pointer */
    brush(x: number, y: number, vx: number, vy: number, radius: number) {
        for (const ring of this.rings) for (const k of ring) {
            if (k.fixed) continue;
            const d = Math.hypot(k.x - x, k.y - y);
            if (d > radius) continue;
            const f = (1 - d / radius) * 0.22;
            k.px -= vx * f;
            k.py -= vy * f;
        }
    }

    /** The page moved: everything lags behind it a little */
    jolt(dy: number) {
        for (const ring of this.rings) for (const k of ring) if (!k.fixed) k.py += dy;
        for (const c of this.catches) c.py += dy;
    }

    throwIn(c: Catch, from: { x: number; y: number }) {
        c.flight = 0;
        c.from = from;
    }

    step(dt: number) {
        this.spare = Math.min(this.spare + dt, STEP * 5);
        while (this.spare >= STEP) {
            this.spare -= STEP;
            this.once();
        }
    }

    private once() {
        this.clock += STEP;
        const drag = 0.975;
        const move = (k: Knot, home: number, fy = 0) => {
            const vx = (k.x - k.px) * drag, vy = (k.y - k.py) * drag;
            k.px = k.x;
            k.py = k.y;
            k.x += vx + (k.hx - k.x) * home;
            k.y += vy + (k.hy - k.y) * home + fy;
        };
        const breeze = Math.sin(this.clock * 0.9) * 0.014;
        this.rings.forEach((ring, r) => ring.forEach((k, s) => {
            if (k.fixed) return;
            move(k, 0.0045);
            k.x += breeze * Math.sin(s + this.clock * 1.7 + r);
            k.y += breeze * Math.cos(s * 1.4 + this.clock * 1.3);
        }));
        move(this.hub, 0.0045);

        const limit = Math.min(this.w * 0.24, this.h * 0.32);
        for (const c of this.catches) {
            c.squash *= 0.93;
            if (c.flight < 1) {
                c.flight = Math.min(1, c.flight + STEP / 0.46);
                const t = c.flight * c.flight;
                c.x = c.px = c.from.x + (c.hx - c.from.x) * t;
                c.y = c.py = c.from.y + (c.hy - c.from.y) * t;
                c.spin = (1 - t) * 260;
                if (c.flight === 1) {
                    c.squash = 1;
                    const d = Math.hypot(c.hx - c.from.x, c.hy - c.from.y) || 1;
                    this.brush(c.x, c.y, ((c.hx - c.from.x) / d) * 60, ((c.hy - c.from.y) / d) * 60, Math.min(this.w, this.h) * 0.42);
                    c.px -= ((c.hx - c.from.x) / d) * 14;
                    c.py -= ((c.hy - c.from.y) / d) * 14;
                    this.onLand?.(c);
                }
                continue;
            }
            if (c.held) {
                c.px = c.x;
                c.py = c.y;
                c.x += (c.held.x - c.x) * 0.3;
                c.y += (c.held.y - c.y) * 0.3;
                if (!c.loose && Math.hypot(c.x - c.hx, c.y - c.hy) > limit) {
                    c.loose = LOOSE_SECONDS;
                    this.blast(c.hx, c.hy, limit * 1.5, 26);
                    this.onSnap?.(c);
                }
                c.spin *= 0.9;
                c.hook = { x: Math.min(this.w * 0.94, Math.max(this.w * 0.06, c.x)), y: -30, length: Math.min(this.h * 0.62, Math.max(this.h * 0.3, c.y + 30)) };
                continue;
            }
            if (c.loose > 0) {
                c.loose = Math.max(0, c.loose - STEP);
                move(c, 0, 0.2);
                const dx = c.x - c.hook.x, dy = c.y - c.hook.y, d = Math.hypot(dx, dy) || 1;
                if (d > c.hook.length) {
                    c.x = c.hook.x + (dx / d) * c.hook.length;
                    c.y = c.hook.y + (dy / d) * c.hook.length;
                }
                // Upside down, in line with the thread
                const hang = 180 - (Math.atan2(dx, dy) * 180) / Math.PI;
                c.spin += (hang - c.tilt - c.spin) * 0.06;
                if (c.loose === 0) {
                    this.throwIn(c, { x: c.x, y: c.y });
                }
                continue;
            }
            move(c, 0.012);
            c.spin *= 0.94;
        }

        for (let i = 0; i < 3; i++) {
            for (const s of this.strands) this.solve(s, 0.5, 0.5, 0.42);
            for (const c of this.catches) if (!c.loose && c.flight === 1) for (const s of c.ties) this.solve(s, c.held ? 0 : 0.12, 0.6, 0.5);
        }
    }

    private solve({ a, b, rest }: Strand, wa: number, wb: number, stiff: number) {
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const f = ((d - rest) / d) * stiff;
        if (!a.fixed) { a.x += dx * f * wa; a.y += dy * f * wa; }
        if (!b.fixed) { b.x -= dx * f * wb; b.y -= dy * f * wb; }
    }
}
