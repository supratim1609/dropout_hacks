import * as THREE from "three";
import { pickQuality } from "./quality";
import {
    planeVert, postFrag, postVert, riftFrag, shardFrag, shardVert, skyFrag, solidFrag, solidVert, waterFrag, webFrag, webVert,
} from "./shaders";

export interface RiftPalette {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
}

interface RiftOptions {
    palette: RiftPalette;
    compact: boolean;
    still: boolean;
}

const HUB = new THREE.Vector3(0, 56, 0);
const RIFT = new THREE.Vector3(0, 56, -34);
const TOWER_X = 44;

/** Colours stay in display space: the shaders write straight to the canvas with no tone mapping. */
const ink = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

/** Small deterministic generator, so the skyline is the same on every visit. */
const seeded = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
};

const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

export class RiftScene {
    private renderer: THREE.WebGLRenderer;
    private scene = new THREE.Scene();
    private camera = new THREE.PerspectiveCamera(45, 1, 1, 900);
    private target: THREE.WebGLRenderTarget;
    private postScene = new THREE.Scene();
    private postCamera = new THREE.Camera();
    private post: THREE.ShaderMaterial;
    private disposables: { dispose: () => void }[] = [];

    private uniforms = {
        uPrimary: { value: new THREE.Color() },
        uSecondary: { value: new THREE.Color() },
        uAccent: { value: new THREE.Color() },
        uBg: { value: new THREE.Color() },
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uOpen: { value: 0 },
        uRift: { value: RIFT },
        uHub: { value: HUB },
        uHit: { value: new THREE.Vector3(0, 56, 0) },
        uPluck: { value: 0 },
        uTear: { value: 0 },
        uReveal: { value: 0 },
        uWidth: { value: 1.7 },
        uRes: { value: new THREE.Vector2(1, 1) },
    };
    private goal: Record<"uPrimary" | "uSecondary" | "uAccent" | "uBg", THREE.Color>;

    private progress = 0;
    private smoothProgress = 0;
    private pointer = new THREE.Vector2();
    private easedPointer = new THREE.Vector2();
    private intro = 0;
    private introRunning = false;
    private frame = 0;
    private last = 0;
    private ratio: number;
    private floor: number;
    private size = { w: 1, h: 1 };
    private slowFrames = 0;
    private readonly compact: boolean;
    private readonly still: boolean;
    private path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 19, 126),
        new THREE.Vector3(0, 30, 82),
        new THREE.Vector3(0, 50, 36),
        new THREE.Vector3(0, 56, 2),
        new THREE.Vector3(0, 56, -27),
    ]);

    constructor(canvas: HTMLCanvasElement, { palette, compact, still }: RiftOptions) {
        this.compact = compact;
        this.still = still;
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
        this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        const quality = pickQuality(compact);
        this.ratio = quality.ratio;
        this.floor = quality.floor;

        this.goal = { uPrimary: ink(palette.primary), uSecondary: ink(palette.secondary), uAccent: ink(palette.accent), uBg: ink(palette.bg) };
        this.uniforms.uPrimary.value.copy(this.goal.uPrimary);
        this.uniforms.uSecondary.value.copy(this.goal.uSecondary);
        this.uniforms.uAccent.value.copy(this.goal.uAccent);
        this.uniforms.uBg.value.copy(this.goal.uBg);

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
                uWipeColor: this.uniforms.uBg,
                uFocus: { value: new THREE.Vector2(0.5, 0.5) },
            },
        });
        const quad = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(2, 2)), this.post);
        quad.frustumCulled = false;
        this.postScene.add(quad);
        this.disposables.push(this.post, this.target);

        this.buildSky();
        this.buildRift();
        this.buildSolids();
        this.buildWeb();
        this.buildShards();

        if (still) {
            this.intro = 1;
            this.uniforms.uTime.value = 4;
        }
    }

    private keep<T extends { dispose: () => void }>(item: T): T {
        this.disposables.push(item);
        return item;
    }

    private material(vertexShader: string, fragmentShader: string, extra: THREE.ShaderMaterialParameters = {}) {
        return this.keep(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.uniforms, ...extra }));
    }

    private buildSky() {
        const sky = new THREE.Mesh(this.keep(new THREE.SphereGeometry(700, 24, 16)), this.material(planeVert, skyFrag, { side: THREE.BackSide, depthWrite: false }));
        sky.renderOrder = -2;
        const water = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(900, 900)), this.material(planeVert, waterFrag));
        water.rotation.x = -Math.PI / 2;
        water.position.z = -250;
        this.scene.add(sky, water);
    }

    private buildRift() {
        const rift = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(96, 96)), this.material(planeVert, riftFrag, { side: THREE.DoubleSide }));
        rift.position.copy(RIFT);
        this.scene.add(rift);
    }

    /** Skyline, the hanging city above it, the cantilever bridge and its traffic, in one draw call. */
    private buildSolids() {
        const rand = seeded(1943);
        const matrices: THREE.Matrix4[] = [];
        const sizes: number[] = [];
        const info: number[] = [];
        const X = new THREE.Vector3(1, 0, 0);

        const push = (pos: THREE.Vector3, quat: THREE.Quaternion, size: THREE.Vector3, kind: number, seed: number) => {
            matrices.push(new THREE.Matrix4().compose(pos, quat, size));
            sizes.push(size.x, size.y, size.z);
            info.push(kind, seed);
        };
        const still = new THREE.Quaternion();
        const box = (x: number, y: number, z: number, w: number, h: number, d: number, kind = 0) =>
            push(new THREE.Vector3(x, y, z), still, new THREE.Vector3(w, h, d), kind, rand());
        const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number) => {
            const dir = b.clone().sub(a);
            const quat = new THREE.Quaternion().setFromUnitVectors(X, dir.clone().normalize());
            push(a.clone().add(b).multiplyScalar(0.5), quat, new THREE.Vector3(dir.length(), t, t), 1, rand());
        };

        // Both river banks, stepping back to the horizon
        const step = this.compact ? 21 : 16;
        for (const side of [-1, 1]) {
            for (let z = 46; z > -330; z -= step) {
                for (let col = 0; col < (this.compact ? 5 : 8); col++) {
                    const w = 9 + rand() * 7;
                    const h = 10 + Math.pow(rand(), 2) * 52 * smooth(60, -90, z) + rand() * 9;
                    const x = side * (104 + col * 17 + rand() * 5);
                    box(x, h / 2, z + rand() * 5, w, h, 9 + rand() * 6);
                    if (h > 34) box(x, h + 3, z, w * 0.55, 7, 6);
                }
            }
        }
        // The other universe, hanging from the top of the frame
        const reach = this.compact ? 5 : 8;
        for (let ix = -reach; ix <= reach; ix++) {
            for (let iz = 0; iz < 8; iz++) {
                const x = ix * 15 + rand() * 5;
                const z = 26 - iz * 24 - rand() * 8;
                const clear = smooth(8, 62, Math.abs(x));
                const h = 8 + rand() * 12 + Math.pow(rand(), 2) * 36 * clear;
                box(x, 126 - h / 2, z, 9 + rand() * 4, h, 10 + rand() * 5);
            }
        }

        // Balanced-cantilever bridge: towers, dipping top chord, anchor arms
        const top = (x: number) => {
            const a = Math.abs(x);
            return a <= TOWER_X ? 23 + 27 * Math.pow(a / TOWER_X, 1.75) : 50 - 34 * Math.pow((a - TOWER_X) / 49.5, 0.85);
        };
        const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
        const low = 14;
        const panel = 5.5;
        for (const z of [-5.5, 5.5]) {
            for (let i = -17; i < 17; i++) {
                const a = i * panel;
                const b = a + panel;
                beam(v(a, top(a), z), v(b, top(b), z), 1.15);
                beam(v(a, low, z), v(b, low, z), 0.95);
                const rising = (a >= 0) === (Math.abs(a) < TOWER_X);
                beam(rising ? v(a, low, z) : v(a, top(a), z), rising ? v(b, top(b), z) : v(b, low, z), 0.5);
                beam(v(a, low, z), v(a, top(a), z), 0.55);
                beam(v(a, 10, z), v(a, low, z), 0.4);
                if (top(a) - low > 17) beam(v(a, (top(a) + low) / 2, z), v(b, (top(b) + low) / 2, z), 0.4);
            }
            for (const x of [-TOWER_X, TOWER_X]) {
                beam(v(x - 1.6, 0, z), v(x, 53, z), 1.9);
                beam(v(x + 1.6, 0, z), v(x, 53, z), 1.9);
            }
        }
        for (let i = -17; i <= 17; i += 1) beam(v(i * panel, top(i * panel), -5.5), v(i * panel, top(i * panel), 5.5), 0.45);
        for (const x of [-TOWER_X, TOWER_X]) {
            for (let y = 18; y < 50; y += 8) {
                beam(v(x, y, -5.5), v(x, y + 8, 5.5), 0.5);
                beam(v(x, y, 5.5), v(x, y + 8, -5.5), 0.5);
            }
            box(x, 2, 0, 11, 6, 20, 1);
        }
        box(0, 9.4, 0, 240, 1.2, 12.5, 1);
        for (let i = 0; i < 54; i++) {
            const lane = rand() > 0.5 ? 1 : -1;
            push(v(rand() * 190 - 95, 10.7, lane * 3.4 + rand()), still, v(1.5, 0.45, 0.45), 2, lane > 0 ? 0.55 + rand() * 0.4 : rand() * 0.45);
        }

        const geometry = this.keep(new THREE.BoxGeometry(1, 1, 1));
        geometry.setAttribute("aSize", new THREE.InstancedBufferAttribute(new Float32Array(sizes), 3));
        geometry.setAttribute("aInfo", new THREE.InstancedBufferAttribute(new Float32Array(info), 2));
        const mesh = new THREE.InstancedMesh(geometry, this.material(solidVert, solidFrag), matrices.length);
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.frustumCulled = false;
        this.disposables.push(mesh);
        this.scene.add(mesh);
    }

    /** An orb web strung between the towers, the truss below and the city above. */
    private buildWeb() {
        const rand = seeded(77);
        const spokes = 24;
        const angles = Array.from({ length: spokes }, (_, i) => ((i + (rand() - 0.5) * 0.42) / spokes) * Math.PI * 2);
        const lengths = angles.map((a) => {
            const c = Math.abs(Math.cos(a));
            const s = Math.sin(a);
            return Math.min(TOWER_X / Math.max(c, 0.01), s > 0 ? 50 / Math.max(s, 0.01) : 31 / Math.max(-s, 0.01), 62);
        });
        const A: number[] = [], B: number[] = [], corner: number[] = [], width: number[] = [], index: number[] = [];
        const line = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
            const base = A.length / 3;
            for (const [t, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
                A.push(a.x, a.y, a.z);
                B.push(b.x, b.y, b.z);
                corner.push(t, s);
                width.push(w);
            }
            index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
        };
        const at = (angle: number, r: number) => new THREE.Vector3(HUB.x + Math.cos(angle) * r, HUB.y + Math.sin(angle) * r, 0);

        angles.forEach((a, i) => {
            const n = 8;
            for (let k = 0; k < n; k++) line(at(a, 1.2 + (lengths[i] - 1.2) * (k / n)), at(a, 1.2 + (lengths[i] - 1.2) * ((k + 1) / n)), 1.25);
        });
        const rings = this.compact ? 12 : 16;
        for (let r = 0; r < rings; r++) {
            for (let i = 0; i < spokes; i++) {
                const j = (i + 1) % spokes;
                const a0 = angles[i];
                const a1 = angles[j] + (j === 0 ? Math.PI * 2 : 0);
                const base = 2.2 + Math.pow(r, 1.12) * 1.62;
                const r0 = base + (i / spokes) * 1.2 + (rand() - 0.5) * 0.35;
                const r1 = base + ((i + 1) / spokes) * 1.2;
                if (r0 > Math.min(lengths[i], lengths[j]) * 0.94 || rand() < 0.025) continue;
                let prev = at(a0, r0);
                for (let k = 1; k <= 5; k++) {
                    const t = k / 5;
                    const next = at(a0 + (a1 - a0) * t, (r0 + (r1 - r0) * t) * (1 - 0.34 * t * (1 - t)));
                    line(prev, next, 0.85);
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
        const web = new THREE.Mesh(geometry, this.material(webVert, webFrag, { transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        web.frustumCulled = false;
        this.scene.add(web);
    }

    private buildShards() {
        const rand = seeded(5);
        const count = this.compact ? 46 : 96;
        const geometry = new THREE.InstancedBufferGeometry();
        const base = new THREE.TetrahedronGeometry(1);
        geometry.setAttribute("position", base.getAttribute("position"));
        geometry.setAttribute("normal", base.getAttribute("normal"));
        geometry.instanceCount = count;
        const orbit: number[] = [], spin: number[] = [], tone: number[] = [];
        for (let i = 0; i < count; i++) {
            orbit.push(rand() * Math.PI * 2, 28 + Math.pow(rand(), 1.6) * 44, -14 + rand() * 62, 0.45 + Math.pow(rand(), 3) * 3.1);
            spin.push(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
            tone.push(rand());
        }
        geometry.setAttribute("aOrbit", new THREE.InstancedBufferAttribute(new Float32Array(orbit), 4));
        geometry.setAttribute("aSpin", new THREE.InstancedBufferAttribute(new Float32Array(spin), 3));
        geometry.setAttribute("aTone", new THREE.InstancedBufferAttribute(new Float32Array(tone), 1));
        const mesh = new THREE.Mesh(this.keep(geometry), this.material(shardVert, shardFrag, { side: THREE.DoubleSide }));
        mesh.frustumCulled = false;
        this.disposables.push(base);
        this.scene.add(mesh);
    }

    setPalette(palette: RiftPalette) {
        const next = ink(palette.primary);
        if (next.equals(this.goal.uPrimary)) return;
        this.goal.uPrimary.copy(next);
        this.goal.uSecondary.copy(ink(palette.secondary));
        this.goal.uAccent.copy(ink(palette.accent));
        this.goal.uBg.copy(ink(palette.bg));
        this.uniforms.uPulse.value = this.still ? 0 : 1;
        if (this.still) {
            this.settlePalette(1);
            this.render();
        }
    }

    private settlePalette(k: number) {
        (Object.keys(this.goal) as (keyof typeof this.goal)[]).forEach((key) => this.uniforms[key].value.lerp(this.goal[key], k));
    }

    setProgress(p: number) {
        this.progress = p;
    }

    /** Pointer in -1..1. Movement plucks the web where the pointer crosses it. */
    setPointer(x: number, y: number) {
        const moved = Math.hypot(x - this.pointer.x, y - this.pointer.y);
        this.pointer.set(x, y);
        this.uniforms.uPluck.value = Math.min(2.6, this.uniforms.uPluck.value + moved * 3);
    }

    playIntro() {
        if (!this.still) this.introRunning = true;
    }

    resize(w: number, h: number) {
        this.size = { w, h };
        this.renderer.setPixelRatio(this.ratio);
        this.renderer.setSize(w, h, false);
        const rw = Math.max(2, Math.round(w * this.ratio));
        const rh = Math.max(2, Math.round(h * this.ratio));
        this.target.setSize(rw, rh);
        this.uniforms.uRes.value.set(rw, rh);
        this.post.uniforms.uDot.value = (this.compact ? 4.6 : 5.2) * this.ratio;
        this.camera.aspect = w / h;
        this.camera.fov = w / h < 0.8 ? 62 : w / h < 1.3 ? 52 : 45;
        if (this.still) this.render();
    }

    /** Compile every shader off the main thread before the first frame needs them */
    async warm() {
        this.renderer.setRenderTarget(this.target);
        const main = this.renderer.compileAsync(this.scene, this.camera);
        this.renderer.setRenderTarget(null);
        await Promise.all([main, this.renderer.compileAsync(this.postScene, this.postCamera)]);
    }

    start() {
        if (this.frame || this.still) {
            if (this.still) this.render();
            return;
        }
        this.last = performance.now();
        const loop = (now: number) => {
            this.frame = requestAnimationFrame(loop);
            const dt = Math.min(0.05, (now - this.last) / 1000);
            // Step the resolution down on machines that cannot keep up
            this.slowFrames = now - this.last > 26 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 0.5);
            if (this.slowFrames > 24 && this.ratio > this.floor) {
                this.ratio = Math.max(this.floor, this.ratio - 0.25);
                this.slowFrames = 0;
                this.resize(this.size.w, this.size.h);
            }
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
        const u = this.uniforms;
        u.uTime.value += dt;
        this.settlePalette(1 - Math.exp(-dt * 7));
        u.uPulse.value *= Math.exp(-dt * 2.6);
        u.uPluck.value *= Math.exp(-dt * 1.9);
        if (this.introRunning) this.intro = Math.min(1, this.intro + dt / 2.8);
        this.easedPointer.lerp(this.pointer, 1 - Math.exp(-dt * 4));
        this.smoothProgress += (this.progress - this.smoothProgress) * (1 - Math.exp(-dt * 9));
    }

    private render() {
        const u = this.uniforms;
        const p = this.still ? 0 : this.smoothProgress;
        const fall = 1 - Math.pow(1 - this.intro, 4);
        const { w, h } = this.size;
        const portrait = w / h < 0.9;

        u.uOpen.value = smooth(0.1, 0.85, fall) * (1 + p * 0.55);
        u.uReveal.value = smooth(0.25, 1, this.intro) * 72;
        u.uTear.value = smooth(0.5, 0.86, p);

        const dive = smooth(0, 0.94, p);
        const pos = this.path.getPoint(dive);
        const sway = 1 - dive;
        pos.x += (this.easedPointer.x * 7 + Math.sin(u.uTime.value * 0.22) * 2) * sway;
        pos.y += (this.easedPointer.y * 4 + Math.cos(u.uTime.value * 0.3) * 1) * sway;
        // Opening move: drop out of the hanging city and right yourself above the river
        pos.y += (1 - fall) * 74;
        pos.z += (1 - fall) * 34;
        this.camera.position.copy(pos);
        this.camera.up.set(0, 1, 0);
        this.camera.lookAt(HUB.x, THREE.MathUtils.lerp(portrait ? 21 : 47, HUB.y, dive), -60 * dive);
        this.camera.rotateZ((1 - fall) * Math.PI * 0.9 + this.easedPointer.x * 0.012 * sway - Math.sin(dive * Math.PI) * 0.1);

        const shift = portrait ? 0 : w > 1000 ? 0.235 * (1 - smooth(0, 0.6, p)) : 0.12 * (1 - p);
        this.camera.setViewOffset(w, h, -shift * w, 0, w, h);
        this.camera.updateProjectionMatrix();
        this.camera.updateMatrixWorld();

        const ndc = new THREE.Vector3(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(pos).normalize();
        if (Math.abs(ndc.z) > 0.01) u.uHit.value.copy(pos).addScaledVector(ndc, -pos.z / ndc.z);

        const focus = RIFT.clone().project(this.camera);
        this.post.uniforms.uFocus.value.set(focus.x * 0.5 + 0.5, focus.y * 0.5 + 0.5);
        this.post.uniforms.uSplit.value = 0.006 + u.uPulse.value * 0.05 + (1 - fall) * 0.03 + p * 0.012;
        this.post.uniforms.uWipe.value = smooth(0.62, 0.83, p);

        this.renderer.setRenderTarget(this.target);
        this.renderer.render(this.scene, this.camera);
        this.renderer.setRenderTarget(null);
        this.renderer.render(this.postScene, this.postCamera);
    }

    dispose() {
        this.stop();
        this.disposables.forEach((item) => item.dispose());
        this.renderer.dispose();
    }
}
