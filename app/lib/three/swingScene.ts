import * as THREE from "three";
import { pickQuality } from "./quality";
import { planeVert, postFrag, postVert, riftFrag, skyFrag, webFrag, webVert } from "./shaders";
import { cityFrag, cityVert, letterFrag, letterVert, roadFrag, strandFrag, strandVert, STREET } from "./swingShaders";
import type { RiftPalette } from "./riftScene";

interface SwingOptions {
    palette: RiftPalette;
    dates: string[];
    /** Resolved CSS font family for the 3D lettering */
    font: string;
    compact: boolean;
}

interface Gate {
    at: THREE.Vector3;
    uniforms: Record<string, THREE.IUniform>;
    web: THREE.Mesh;
    letters: THREE.Mesh | null;
}

const EYE = 57;
const CURB = 35;
const LAST = STREET.firstGate - STREET.block * (STREET.gates - 1);
const RIFT = new THREE.Vector3(0, 66, LAST - 330);
const LAYERS = 14;

const ink = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const seeded = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
};

/** First-person web-swing down a comic avenue: one gate per phase, a new universe behind each. */
export class SwingScene {
    /** Scroll is measured in legs: the drop in, one per gate, and the run into the rift */
    static readonly LEGS = STREET.gates + 1;

    private renderer: THREE.WebGLRenderer;
    private scene = new THREE.Scene();
    private camera = new THREE.PerspectiveCamera(50, 1, 1, 1700);
    private target: THREE.WebGLRenderTarget;
    private postScene = new THREE.Scene();
    private postCamera = new THREE.Camera();
    private post: THREE.ShaderMaterial;
    private disposables: { dispose: () => void }[] = [];
    private letterParts: { dispose: () => void }[] = [];
    private gates: Gate[] = [];

    private uniforms = {
        uPrimary: { value: new THREE.Color() },
        uSecondary: { value: new THREE.Color() },
        uAccent: { value: new THREE.Color() },
        uBg: { value: new THREE.Color() },
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uOpen: { value: 0.9 },
        uRift: { value: RIFT },
        uRes: { value: new THREE.Vector2(1, 1) },
        uWidth: { value: 1.5 },
        uTurn: { value: new THREE.Vector2() },
        uTall: { value: 900 },
    };
    private skyTone = { value: new THREE.Color() };
    private strand = {
        uFrom: { value: new THREE.Vector3() },
        uTo: { value: new THREE.Vector3() },
        uSide: { value: new THREE.Vector3() },
        uSpan: { value: new THREE.Vector2() },
    };
    private goal: Record<"uPrimary" | "uSecondary" | "uAccent" | "uBg", THREE.Color>;

    private progress = 0;
    private eased = -1;
    private pointer = new THREE.Vector2();
    private easedPointer = new THREE.Vector2();
    private pluck = 0;
    private frame = 0;
    private last = 0;
    private ratio: number;
    private floor: number;
    private size = { w: 1, h: 1 };
    private portrait: boolean | null = null;
    private slowFrames = 0;
    private options: SwingOptions;

    constructor(canvas: HTMLCanvasElement, options: SwingOptions) {
        this.options = options;
        const { palette, compact } = options;
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
        this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        const quality = pickQuality(compact);
        this.ratio = quality.ratio;
        this.floor = quality.floor;
        this.goal = { uPrimary: ink(palette.primary), uSecondary: ink(palette.secondary), uAccent: ink(palette.accent), uBg: ink(palette.bg) };
        this.settlePalette(1);

        this.target = new THREE.WebGLRenderTarget(4, 4, {
            type: THREE.HalfFloatType,
            samples: quality.samples,
            generateMipmaps: true,
            minFilter: THREE.LinearMipmapLinearFilter,
            depthTexture: new THREE.DepthTexture(4, 4),
        });
        this.post = new THREE.ShaderMaterial({
            vertexShader: postVert,
            fragmentShader: postFrag,
            depthTest: false,
            depthWrite: false,
            uniforms: {
                tColor: { value: this.target.texture },
                tDepth: { value: this.target.depthTexture },
                uRes: this.uniforms.uRes,
                uDot: { value: 6 },
                uNear: { value: this.camera.near },
                uFar: { value: this.camera.far },
                uSplit: { value: 0.006 },
                uWipe: { value: 0 },
                uWipeColor: this.uniforms.uPrimary,
                uFocus: { value: new THREE.Vector2(0.5, 0.5) },
            },
        });
        const quad = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(2, 2)), this.post);
        quad.frustumCulled = false;
        this.postScene.add(quad);
        this.disposables.push(this.post, this.target);

        this.buildSky();
        this.buildCity();
        this.buildGates();
        this.buildStrand();
    }

    private keep<T extends { dispose: () => void }>(item: T): T {
        this.disposables.push(item);
        return item;
    }

    private buildSky() {
        const sky = new THREE.Mesh(
            this.keep(new THREE.SphereGeometry(1500, 24, 16)),
            this.keep(new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: skyFrag, uniforms: { ...this.uniforms, uPrimary: this.skyTone }, side: THREE.BackSide, depthWrite: false }))
        );
        sky.renderOrder = -2;
        const road = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(400, 1500)), this.keep(new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: roadFrag, uniforms: this.uniforms })));
        road.rotation.x = -Math.PI / 2;
        road.position.z = -480;
        const rift = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(250, 250)), this.keep(new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: riftFrag, uniforms: this.uniforms })));
        rift.position.copy(RIFT);
        this.scene.add(sky, road, rift);
    }

    /** Both sides of the avenue, the city hanging above it, and the traffic, in one draw call */
    private buildCity() {
        const rand = seeded(2099);
        const { compact } = this.options;
        const matrices: THREE.Matrix4[] = [];
        const sizes: number[] = [];
        const info: number[] = [];
        const box = (x: number, y: number, z: number, w: number, h: number, d: number, kind = 0, seed = rand()) => {
            matrices.push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z));
            sizes.push(w, h, d);
            info.push(kind, seed);
        };
        const end = RIFT.z + 60;
        for (const side of [-1, 1]) {
            for (let z = 150; z > end; ) {
                // Every gate stands on an open crossroads, so nothing crops the date
                const past = (((STREET.firstGate + 24 - z) % STREET.block) + STREET.block) % STREET.block;
                const gateAhead = STREET.block - past;
                if (past < 25.5 && z > LAST - 10 && z < STREET.firstGate + 26) {
                    z -= 26 - past;
                    continue;
                }
                let depth = 19 + rand() * 15;
                if (gateAhead < depth + 12 && z > LAST) depth = gateAhead;
                const clear = gateAhead > 60 || z < LAST;
                const w = 24 + rand() * 8;
                const h = 46 + Math.pow(rand(), 1.5) * 92;
                const x = side * (CURB + w / 2 + (rand() < 0.3 ? 4 : 0));
                const mid = z - depth / 2;
                box(x, h / 2, mid, w, h, depth);
                box(x, h + 1, mid, w + 2.4, 2, depth + 1.6, 1);
                if (rand() < 0.55) box(x + side * 2, h + 9, mid, w * 0.6, 18, depth * 0.6);
                if (rand() < 0.4) box(x - side * 5, h + 8, mid + 3, 0.7, 18 + rand() * 14, 0.7, 1);
                // Water tanks, ledges, fire-escape landings and signs keep the walls from being plain boxes
                if (rand() < 0.45) box(x - side * 4, h + 7, mid - 4, 6, 7, 6, 1);
                const face = side * CURB;
                const near = x - side * (w / 2);
                if (rand() < 0.5) for (let y = 14; y < h - 8; y += 9) box(near - side * 1.2, y, mid, 2.6, 0.6, depth * 0.5, 1);
                else if (clear && rand() < 0.7) box(near - side * 1, 20 + rand() * (h * 0.5), mid, 1.4, 12 + rand() * 12, depth * 0.62, 3);
                if (clear && rand() < 0.4) box(face - side * 3.5, 24 + rand() * 26, mid - depth * 0.3, 8, 15, 1.4, 3);
                if (!compact || rand() < 0.5) box(side * (CURB + 46 + rand() * 10), 50 + rand() * 40, mid, 30, 100 + rand() * 90, depth);
                z -= depth + (rand() < 0.16 ? 11 : 0.6);
            }
        }
        // The other universe hangs over the avenue
        for (let z = 60; z > end; z -= compact ? 34 : 24) {
            for (const col of compact ? [-1, 0, 1] : [-2, -1, 0, 1, 2]) {
                const h = 22 + Math.pow(rand(), 2) * 66 * (col === 0 ? 0.45 : 1);
                box(col * 31 + rand() * 9, 262 - h / 2, z - rand() * 12, 19 + rand() * 8, h, 17 + rand() * 7);
            }
        }
        for (let i = 0; i < (compact ? 60 : 120); i++) {
            const lane = i % 2 ? 1 : -1;
            const inner = rand() < 0.5 ? 5 : 14.5;
            const seed = lane > 0 ? 0.55 + rand() * 0.45 : rand() * 0.45;
            const z = rand() * 1100 - 960;
            for (const eye of [-1.1, 1.1]) box(lane * inner + eye, 1.6, z, 0.8, 0.8, 5, 2, seed);
        }
        const geometry = this.keep(new THREE.BoxGeometry(1, 1, 1));
        geometry.setAttribute("aSize", new THREE.InstancedBufferAttribute(new Float32Array(sizes), 3));
        geometry.setAttribute("aInfo", new THREE.InstancedBufferAttribute(new Float32Array(info), 2));
        const mesh = new THREE.InstancedMesh(geometry, this.keep(new THREE.ShaderMaterial({ vertexShader: cityVert, fragmentShader: cityFrag, uniforms: this.uniforms })), matrices.length);
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.frustumCulled = false;
        this.disposables.push(mesh);
        this.scene.add(mesh);
    }

    /** Orb webs strung wall to wall */
    private buildGates() {
        for (let g = 0; g < STREET.gates; g++) {
            const rand = seeded(311 + g * 97);
            const at = new THREE.Vector3(0, 62, STREET.firstGate - STREET.block * g);
            const spokes = 22;
            const angles = Array.from({ length: spokes }, (_, i) => ((i + (rand() - 0.5) * 0.44) / spokes) * Math.PI * 2);
            const lengths = angles.map((a) => Math.min(CURB / Math.max(Math.abs(Math.cos(a)), 0.01), (Math.sin(a) > 0 ? 46 : 52) / Math.max(Math.abs(Math.sin(a)), 0.01), 56));
            const A: number[] = [], B: number[] = [], corner: number[] = [], width: number[] = [], index: number[] = [];
            const line = (p: THREE.Vector3, q: THREE.Vector3, w: number) => {
                const base = A.length / 3;
                for (const [t, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
                    A.push(p.x, p.y, p.z);
                    B.push(q.x, q.y, q.z);
                    corner.push(t, s);
                    width.push(w);
                }
                index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
            };
            const point = (a: number, r: number) => new THREE.Vector3(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, at.z - 6);
            angles.forEach((a, i) => {
                for (let k = 0; k < 7; k++) line(point(a, 1 + ((lengths[i] - 1) * k) / 7), point(a, 1 + ((lengths[i] - 1) * (k + 1)) / 7), 1.2);
            });
            for (let r = 0; r < (this.options.compact ? 10 : 14); r++) {
                for (let i = 0; i < spokes; i++) {
                    const j = (i + 1) % spokes;
                    const a0 = angles[i], a1 = angles[j] + (j === 0 ? Math.PI * 2 : 0);
                    const radius = 2.4 + Math.pow(r, 1.14) * 2.2 + (i / spokes) * 1.6;
                    if (radius > Math.min(lengths[i], lengths[j]) * 0.95) continue;
                    let prev = point(a0, radius);
                    for (let k = 1; k <= 4; k++) {
                        const t = k / 4;
                        const next = point(a0 + (a1 - a0) * t, (radius + (1.6 / spokes) * t) * (1 - 0.34 * t * (1 - t)));
                        line(prev, next, 0.8);
                        prev = next;
                    }
                }
            }
            const geometry = this.keep(new THREE.BufferGeometry());
            geometry.setAttribute("position", new THREE.Float32BufferAttribute(A, 3));
            geometry.setAttribute("aA", new THREE.Float32BufferAttribute(A, 3));
            geometry.setAttribute("aB", new THREE.Float32BufferAttribute(B, 3));
            geometry.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
            geometry.setAttribute("aW", new THREE.Float32BufferAttribute(width, 1));
            geometry.setIndex(index);
            const uniforms: Record<string, THREE.IUniform> = {
                ...this.uniforms,
                uHub: { value: at }, uAt: { value: at }, uHit: { value: at.clone() }, uPluck: { value: 0 }, uTear: { value: 0 }, uReveal: { value: 0 },
                uIn: { value: 0 }, uOut: { value: 0 }, uZone: { value: g }, tText: { value: null },
            };
            const web = new THREE.Mesh(geometry, this.keep(new THREE.ShaderMaterial({ vertexShader: webVert, fragmentShader: webFrag, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
            web.frustumCulled = false;
            this.scene.add(web);
            this.gates.push({ at, uniforms, web, letters: null });
        }
    }

    /** Each date is drawn once with the site's own typeface, then cut into letters and stacked into depth */
    private buildLetters() {
        this.letterParts.forEach((part) => part.dispose());
        this.letterParts = [];
        this.gates.forEach((gate, g) => {
            if (gate.letters) this.scene.remove(gate.letters);
            const rand = seeded(17 + g * 31);
            const rows = this.portrait ? this.options.dates[g].split(" ") : [this.options.dates[g]];
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            const px = this.options.compact ? 230 : 340;
            const face = `900 ${px}px ${this.options.font}`;
            ctx.font = face;
            const pad = px * 0.06;
            const cap = px * 0.76;
            const rowTall = cap + pad * 2;
            const spread = (row: string) => [...row].reduce((sum, c) => sum + ctx.measureText(c).width + pad * 2, 0);
            canvas.width = Math.ceil(Math.max(...rows.map(spread)));
            canvas.height = Math.ceil(rowTall * rows.length);
            ctx.font = face;
            ctx.fillStyle = "#fff";
            const drawn = rows.map((row) => [...row].map((c) => ({ c, w: ctx.measureText(c).width })));
            const widest = Math.max(...drawn.map((row) => row.reduce((sum, l) => sum + l.w, 0)));
            // World units per texture pixel: as big as the street allows
            const unit = Math.min((this.portrait ? 40 : 74) / widest, (this.portrait ? 25 : 31) / cap);

            const position: number[] = [], uv: number[] = [], center: number[] = [], layer: number[] = [], random: number[] = [], index: number[] = [];
            drawn.forEach((row, r) => {
                let u = 0;
                let x = -row.reduce((sum, l) => sum + l.w, 0) / 2;
                const top = r * rowTall;
                const y = ((rows.length - 1) / 2 - r) * cap * 1.13 * unit;
                row.forEach(({ c, w }) => {
                    ctx.fillText(c, u + pad, top + pad + cap - (cap - px * 0.7) / 2);
                    const box = { w: w + pad * 2, h: rowTall };
                    const mid = [(x + w / 2) * unit, y, 0];
                    const chance = [rand(), rand(), rand()];
                    if (c !== " ") {
                        for (let l = LAYERS - 1; l >= 0; l--) {
                            const base = position.length / 3;
                            for (const [sx, sy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
                                position.push(sx * box.w * unit, sy * box.h * unit, -l * 0.55);
                                uv.push((u + (sx + 0.5) * box.w) / canvas.width, 1 - (top + (0.5 - sy) * box.h) / canvas.height);
                                center.push(...mid);
                                layer.push(l / (LAYERS - 1), sy + 0.5);
                                random.push(...chance);
                            }
                            index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
                        }
                    }
                    u += box.w;
                    x += w;
                });
            });
            const texture = new THREE.CanvasTexture(canvas);
            texture.anisotropy = 4;
            gate.uniforms.tText.value = texture;
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
            geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
            geometry.setAttribute("aCenter", new THREE.Float32BufferAttribute(center, 3));
            geometry.setAttribute("aLayer", new THREE.Float32BufferAttribute(layer, 2));
            geometry.setAttribute("aRand", new THREE.Float32BufferAttribute(random, 3));
            geometry.setIndex(index);
            const material = new THREE.ShaderMaterial({ vertexShader: letterVert, fragmentShader: letterFrag, uniforms: gate.uniforms, side: THREE.DoubleSide });
            gate.letters = new THREE.Mesh(geometry, material);
            gate.letters.frustumCulled = false;
            this.scene.add(gate.letters);
            this.letterParts.push(texture, geometry, material);
        });
    }

    private buildStrand() {
        const corner: number[] = [], width: number[] = [], split: number[] = [], index: number[] = [];
        for (const [w, near, far] of [[1, 0, 0], [0.5, 0.16, 0.5], [0.5, -0.16, -0.5], [0.35, 0, 1]]) {
            const base = width.length;
            for (const [t, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
                corner.push(t, s);
                width.push(w);
                split.push(near, far);
            }
            index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
        }
        const geometry = this.keep(new THREE.BufferGeometry());
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Array(width.length * 3).fill(0), 3));
        geometry.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
        geometry.setAttribute("aW", new THREE.Float32BufferAttribute(width, 1));
        geometry.setAttribute("aSplit", new THREE.Float32BufferAttribute(split, 2));
        geometry.setIndex(index);
        const mesh = new THREE.Mesh(geometry, this.keep(new THREE.ShaderMaterial({ vertexShader: strandVert, fragmentShader: strandFrag, uniforms: { ...this.uniforms, ...this.strand }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })));
        mesh.frustumCulled = false;
        mesh.renderOrder = 5;
        this.scene.add(mesh);
    }

    setPalette(palette: RiftPalette) {
        const next = ink(palette.primary);
        if (next.equals(this.goal.uPrimary)) return;
        this.goal.uPrimary.copy(next);
        this.goal.uSecondary.copy(ink(palette.secondary));
        this.goal.uAccent.copy(ink(palette.accent));
        this.goal.uBg.copy(ink(palette.bg));
        this.uniforms.uPulse.value = 1;
    }

    private settlePalette(k: number) {
        (Object.keys(this.goal) as (keyof typeof this.goal)[]).forEach((key) => this.uniforms[key].value.lerp(this.goal[key], k));
    }

    /** 0..1 over the whole track */
    setProgress(p: number) {
        this.progress = p;
    }

    setPointer(x: number, y: number) {
        this.pluck = Math.min(2.4, this.pluck + Math.hypot(x - this.pointer.x, y - this.pointer.y) * 2.6);
        this.pointer.set(x, y);
    }

    resize(w: number, h: number) {
        this.size = { w, h };
        this.renderer.setPixelRatio(this.ratio);
        this.renderer.setSize(w, h, false);
        const rw = Math.max(2, Math.round(w * this.ratio));
        const rh = Math.max(2, Math.round(h * this.ratio));
        this.target.setSize(rw, rh);
        this.uniforms.uRes.value.set(rw, rh);
        this.uniforms.uTall.value = rh;
        this.post.uniforms.uDot.value = (this.options.compact ? 4.6 : 5.2) * this.ratio;
        this.camera.aspect = w / h;
        this.camera.fov = w / h < 0.8 ? 64 : w / h < 1.3 ? 58 : 50;
        const portrait = w / h < 0.9;
        if (portrait !== this.portrait) {
            this.portrait = portrait;
            this.buildLetters();
        }
    }

    /** Compile every shader off the main thread before the first frame needs them */
    async warm() {
        this.renderer.setRenderTarget(this.target);
        const main = this.renderer.compileAsync(this.scene, this.camera);
        this.renderer.setRenderTarget(null);
        await Promise.all([main, this.renderer.compileAsync(this.postScene, this.postCamera)]);
    }

    start() {
        if (this.frame) return;
        this.last = performance.now();
        const loop = (now: number) => {
            this.frame = requestAnimationFrame(loop);
            this.slowFrames = now - this.last > 26 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 0.5);
            if (this.slowFrames > 24 && this.ratio > this.floor) {
                this.ratio = Math.max(this.floor, this.ratio - 0.25);
                this.slowFrames = 0;
                this.resize(this.size.w, this.size.h);
            }
            const dt = Math.min(0.05, (now - this.last) / 1000);
            this.last = now;
            this.update(dt);
            this.render();
        };
        this.frame = requestAnimationFrame(loop);
    }

    stop() {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }

    private update(dt: number) {
        this.uniforms.uTime.value += dt;
        this.settlePalette(1 - Math.exp(-dt * 7));
        this.uniforms.uPulse.value *= Math.exp(-dt * 2.6);
        this.pluck *= Math.exp(-dt * 1.9);
        this.easedPointer.lerp(this.pointer, 1 - Math.exp(-dt * 4));
        this.eased = this.eased < 0 ? this.progress : this.eased + (this.progress - this.eased) * (1 - Math.exp(-dt * 6));
    }

    private render() {
        const u = this.uniforms;
        const time = u.uTime.value;
        const { w, h } = this.size;
        const raw = clamp01(this.eased) * SwingScene.LEGS;
        const leg = Math.min(SwingScene.LEGS - 1, Math.floor(raw));
        const f = raw - leg;
        // Each leg lingers at its stop, then commits to the swing
        // The last one is over early: the next section slides in over the wipe
        const t = leg === SwingScene.LEGS - 1 ? smooth(0.08, 0.66, f) : f * 0.06 + smooth(0.16, 0.94, f) * 0.94;
        const stand = this.portrait ? 92 : 80;
        const side = leg % 2 ? -1 : 1;

        const pos = new THREE.Vector3(0, EYE, 0);
        let k: number;
        if (leg === 0) {
            k = t;
            pos.z = THREE.MathUtils.lerp(120, STREET.firstGate + stand, t);
            pos.y = THREE.MathUtils.lerp(112, EYE, smooth(0, 0.8, t));
        } else {
            const from = STREET.firstGate - STREET.block * (leg - 1) + stand;
            const to = leg === SwingScene.LEGS - 1 ? RIFT.z + 40 : from - STREET.block;
            pos.z = THREE.MathUtils.lerp(from, to, t);
            // Level through the web, then drop into the arc
            k = clamp01((pos.z - (from - stand - 4)) / (to - (from - stand - 4)));
            if (leg === SwingScene.LEGS - 1) pos.y += k * (RIFT.y - EYE);
        }
        const arc = (1 - Math.cos(k * Math.PI * 2)) / 2;
        const bank = Math.sin(k * Math.PI * 2);
        pos.y -= arc * (leg === 0 ? 40 : 33);
        pos.x = side * arc * 11 + this.easedPointer.x * 5 + Math.sin(time * 0.5) * 1.1;
        pos.y += this.easedPointer.y * 3.5 + Math.cos(time * 0.63) * 0.9;
        this.camera.position.copy(pos);
        this.camera.rotation.set((leg === 0 ? -0.16 * (1 - smooth(0, 0.8, t)) : 0) - bank * 0.17 + this.easedPointer.y * 0.02, -this.easedPointer.x * 0.05 + side * bank * 0.09, side * bank * 0.24 + side * arc * 0.1, "YXZ");

        // Leave room for the caption under the date
        this.camera.setViewOffset(w, h, 0, h * (this.portrait ? 0.15 : 0.1), w, h);
        this.camera.updateProjectionMatrix();
        this.camera.updateMatrixWorld();

        // The line in your hand: shot, held through the arc, let go
        const shot = leg === 0 ? smooth(0.08, 0.2, t) : smooth(0.02, 0.16, k);
        const gone = leg === 0 ? smooth(0.74, 0.9, t) : smooth(0.76, 0.92, k);
        this.strand.uFrom.value.set(side * 1.15, -1.5, -2.4).applyMatrix4(this.camera.matrixWorld);
        this.strand.uTo.value.set(side * 38, 128, (leg === 0 ? -40 : STREET.firstGate - STREET.block * (leg - 1) - 150));
        this.strand.uSide.value.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
        this.strand.uSpan.value.set(gone, shot);

        const ray = new THREE.Vector3(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(pos).normalize();
        this.gates.forEach((gate, g) => {
            const away = pos.z - gate.at.z;
            const live = away > -40 && raw > g + 0.02 && raw < g + 2;
            gate.web.visible = live;
            if (gate.letters) gate.letters.visible = live;
            if (!live) return;
            const v = gate.uniforms;
            v.uReveal.value = smooth(g + 0.25, g + 0.8, raw) * 64;
            v.uIn.value = smooth(g + 0.34, g + 0.93, raw);
            v.uOut.value = smooth(stand - 12, 4, away);
            v.uTear.value = smooth(stand * 0.5, 0, away);
            v.uPluck.value = this.pluck;
            if (Math.abs(ray.z) > 0.01) v.uHit.value.copy(pos).addScaledVector(ray, -(away + 6) / ray.z);
        });
        u.uTurn.value.set(this.easedPointer.x * 0.28 + Math.sin(time * 0.7) * 0.1, -this.easedPointer.y * 0.16 + 0.05);

        // The sky takes the ink of the universe you are in
        const zone = pos.z > this.gates[0].at.z ? 0 : Math.floor((STREET.firstGate - pos.z) / STREET.block) + 1;
        const tone = [u.uPrimary.value, u.uSecondary.value, new THREE.Color(0.8, 0.83, 0.95), u.uAccent.value, u.uPrimary.value][Math.min(4, zone)];
        this.skyTone.value.lerp(tone, 0.08);
        u.uOpen.value = 0.86 + 0.04 * Math.sin(time * 1.7);

        const rush = arc * (leg === 0 ? 0.6 : 1);
        const focus = RIFT.clone().project(this.camera);
        this.post.uniforms.uFocus.value.set(focus.x * 0.5 + 0.5, focus.y * 0.5 + 0.5);
        this.post.uniforms.uSplit.value = 0.005 + rush * 0.02 + u.uPulse.value * 0.05;
        this.post.uniforms.uWipe.value = leg === SwingScene.LEGS - 1 ? smooth(0.36, 0.6, f) : 0;

        this.renderer.setRenderTarget(this.target);
        this.renderer.render(this.scene, this.camera);
        this.renderer.setRenderTarget(null);
        this.renderer.render(this.postScene, this.postCamera);
    }

    dispose() {
        this.stop();
        [...this.disposables, ...this.letterParts].forEach((item) => item.dispose());
        this.renderer.dispose();
    }
}
