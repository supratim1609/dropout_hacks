"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Github, Linkedin, Instagram, X } from "lucide-react";
import { FACES, localPhoto } from "../data/faces";
import { Web, type Catch } from "../lib/webPhysics";
import type { TeamMember } from "../lib/googleSheets";

const SocialLinks = ({ name, socials }: Pick<TeamMember, "name" | "socials">) => {
    const icon = "h-7 w-7";
    const link = "p-3 transition-colors hover:bg-ink hover:text-paper";
    return (
        <div className="flex items-center">
            {socials?.github && (
                <a href={socials.github} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s GitHub profile`} className={link}>
                    <Github className={icon} />
                </a>
            )}
            {socials?.linkedin && (
                <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s LinkedIn profile`} className={link}>
                    <Linkedin className={icon} />
                </a>
            )}
            {socials?.twitter && (
                <a href={socials.twitter} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Twitter profile`} className={link}>
                    {/* X Logo */}
                    <svg className={icon} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                </a>
            )}
            {socials?.instagram && (
                <a href={socials.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Instagram profile`} className={link}>
                    <Instagram className={icon} />
                </a>
            )}
        </div>
    );
};

/** Portraits are laid out at this size and scaled, so they stay sharp when they come to the front */
const CARD_W = 420, CARD_H = 525;

const crop = (face: (typeof FACES)[string]) => {
    const ratio = CARD_H / CARD_W;
    const width = Math.max(1, ratio / face.ratio, Math.min(3.4, 0.5 / face.size));
    const height = width * face.ratio;
    const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
    const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
    return { width: pct(width), height: pct(height / ratio), left: pct(clamp(0.5 - face.x * width, 1 - width)), top: pct(clamp(0.52 - face.y * height, ratio - height) / ratio) };
};

/** The organisers come first in the team list. They sit in the middle: one on top, two underneath */
const LEAD_SEATS = { wide: [2, 7, 8], narrow: [0, 1, 2] };
const LEADS = 3;
const LEAD_SIZE = 1.2;

/** Rows of 5, 6 and 5 when there is width for it, otherwise one, two, four and then threes */
const rowsOf = (n: number, wide: boolean) => {
    const rows: number[] = [];
    for (let left = n, r = 0; left > 0; r++) {
        const take = Math.min(left, wide ? (r % 2 ? 6 : 5) : [1, 2, 4][r] ?? 3);
        rows.push(take);
        left -= take;
    }
    return rows;
};

/** Which seat each member takes. Whoever was sitting in an organiser's seat swaps places */
const seatsOf = (n: number, wide: boolean) => {
    const seats = Array.from({ length: n }, (_, i) => i);
    (wide ? LEAD_SEATS.wide : LEAD_SEATS.narrow).forEach((seat, who) => {
        if (seat >= n) return;
        seats[seats.indexOf(seat)] = seats[who];
        seats[who] = seat;
    });
    return seats;
};

/** Red is the organisers' alone. Everyone else is blue or white, mirrored left and right */
const blues = (n: number, wide: boolean) => {
    const bySeat = rowsOf(n, wide).flatMap((count, r) => Array.from({ length: count }, (_, c) => (Math.min(c, count - 1 - c) + r) % 2 === 1));
    return seatsOf(n, wide).map((seat) => bySeat[seat]);
};
const frameOf = (lead: boolean, wide: boolean, narrow: boolean) => lead ? "bg-primary" : `${narrow ? "bg-secondary" : "bg-paper"} ${wide ? "lg:bg-secondary" : "lg:bg-paper"}`;
/** The panel behind an opened card contrasts with its frame */
const toneOf = (lead: boolean, wide: boolean, narrow: boolean) => lead ? "bg-secondary text-ink" : `${narrow ? "bg-primary text-[var(--on-primary)]" : "bg-secondary text-ink"} ${wide ? "lg:bg-primary lg:text-[var(--on-primary)]" : "lg:bg-secondary lg:text-ink"}`;

/** Where every member hangs on the stage */
const spots = (n: number, w: number, h: number) => {
    const wide = w >= 1024;
    const rows = rowsOf(n, wide);
    // On phones the organisers' two rows are taller
    const tall = rows.map((_, r) => (!wide && r < 2 ? 1.3 : 1)), all = tall.reduce((a, b) => a + b, 0);
    const middle = tall.map((t, r) => (tall.slice(0, r).reduce((a, b) => a + b, 0) + t / 2) / all);
    const places = rows.flatMap((count, r) => Array.from({ length: count }, (_, c) => {
        const i = r * 7 + c;
        return {
            x: w * ((c + 0.5) / count + Math.sin(i * 5.1) * (wide ? 0.016 : 0.012)),
            y: h * ((wide ? 0.05 : 0.035) + middle[r] * 0.9 + Math.sin(i * 3.7) * (wide ? 0.022 : 0.007)),
        };
    }));
    return seatsOf(n, wide).map((seat) => places[seat]);
};

const WORDS = ["SNAP!", "BOING!", "WHOA!"];

/** The whole team, stuck in one web. Pluck it, stretch it, tear people off it; click someone to bring them to the front. */
export const TeamWeb = ({ members }: { members: TeamMember[] }) => {
    const wideBlue = blues(members.length, true), narrowBlue = blues(members.length, false);
    const photos = members.map((m) => localPhoto(m.image));
    const stage = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const cards = useRef<(HTMLLIElement | null)[]>([]);
    const closer = useRef<HTMLButtonElement>(null);
    const wake = useRef<() => void>(() => {});
    const front = useRef(-1);
    const [open, setOpen] = useState(-1);
    /** Who the panel still shows while it closes */
    const [shown, setShown] = useState(-1);

    const show = useCallback((i: number) => {
        const el = stage.current, card = cards.current[i >= 0 ? i : front.current];
        if (el && card) {
            const a = el.getBoundingClientRect(), b = card.getBoundingClientRect();
            el.style.setProperty("--ox", `${b.left + b.width / 2 - a.left}px`);
            el.style.setProperty("--oy", `${b.top + b.height / 2 - a.top}px`);
        }
        front.current = i;
        setOpen(i);
        if (i >= 0) setShown(i);
        wake.current();
    }, []);

    useEffect(() => {
        if (open < 0) return;
        const card = cards.current[open]?.querySelector("button");
        // Bring the stage fully into view first: the portrait is placed relative to it
        stage.current?.scrollIntoView({ block: "start", behavior: "smooth" });
        closer.current?.focus({ preventScroll: true });
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") show(-1);
            if (e.key === "ArrowRight") show((open + 1) % members.length);
            if (e.key === "ArrowLeft") show((open + members.length - 1) % members.length);
        };
        window.addEventListener("keydown", key);
        return () => {
            window.removeEventListener("keydown", key);
            if (front.current < 0) card?.focus({ preventScroll: true });
        };
    }, [open, members.length, show]);

    useEffect(() => {
        const el = stage.current, paper = canvas.current, ctx = paper?.getContext("2d");
        if (!el || !paper || !ctx) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const ink = getComputedStyle(el).getPropertyValue("--color-ink").trim() || "#05060f";
        const n = members.length;
        let web: Web, W = 0, H = 0, ratio = 1, base = 1;
        let frame = 0, last = 0, visible = false, thrown = still;
        let queue: { i: number; at: number }[] = [];
        let words: { text: string; x: number; y: number; age: number; turn: number }[] = [];
        /** How far each card has come to the front, 0 to 1, with a little spring in it */
        const near = members.map(() => ({ x: 0, v: 0 }));
        const lift = members.map(() => 0);
        let hovered = -1, lastY = window.scrollY, nextGust = 2.5;

        const build = () => {
            const w = el.clientWidth, h = el.clientHeight;
            if (w === W && h === H) return;
            // A phone's address bar sliding away is not worth starting over for
            if (web && w === W && Math.abs(h - H) < 120) return;
            W = w;
            H = h;
            ratio = Math.min(W < 700 ? 2 : 1.5, window.devicePixelRatio || 1);
            paper.width = Math.round(W * ratio);
            paper.height = Math.round(H * ratio);
            base = (W >= 1024 ? Math.min(W / 8.6, H * 0.185) : Math.min(W / 4.9, H * 0.095)) / CARD_W;
            web = new Web(W, H, spots(n, W, H));
            web.onSnap = (c) => say(c, 0);
            web.onLand = (c) => { if (c.loose === 0 && landed++ >= n) say(c, 1); };
            el.style.setProperty("--label", `${(W < 700 ? 13.5 : Math.min(24, W / 66)) / base}px`);
            if (!thrown) web.catches.forEach((c) => { c.flight = 0; c.x = c.px = -9999; });
            wakeUp();
        };
        let landed = 0;
        const say = (c: Catch, which: number) => {
            words.push({ text: WORDS[which === 0 && landed % 2 ? 2 : which], x: which ? c.x : c.hx, y: which ? c.y - 60 : c.hy, age: 0, turn: (words.length % 2 ? 1 : -1) * 9 });
            landed++;
        };

        const lines = () => {
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, W, H);
            ctx.strokeStyle = ink;
            ctx.lineCap = "round";
            const { rings, hub, catches } = web;
            ctx.lineWidth = W < 700 ? 1.6 : 2.6;
            ctx.beginPath();
            for (let s = 0; s < rings[0].length; s++) {
                ctx.moveTo(hub.x, hub.y);
                for (const ring of rings) ctx.lineTo(ring[s].x, ring[s].y);
            }
            ctx.stroke();
            ctx.lineWidth = W < 700 ? 1.1 : 1.8;
            ctx.beginPath();
            for (const ring of rings) for (let s = 0; s < ring.length; s++) {
                const a = ring[s], b = ring[(s + 1) % ring.length];
                const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                ctx.moveTo(a.x, a.y);
                ctx.quadraticCurveTo(mx + (hub.x - mx) * 0.07, my + (hub.y - my) * 0.07, b.x, b.y);
            }
            ctx.stroke();
            ctx.lineWidth = W < 700 ? 2.4 : 4;
            ctx.beginPath();
            for (const c of catches) {
                if (c.flight < 1) continue;
                if (c.loose) { ctx.moveTo(c.hook.x, c.hook.y); ctx.lineTo(c.x, c.y); continue; }
                for (const t of c.ties) { ctx.moveTo(c.x, c.y); ctx.lineTo(t.b.x, t.b.y); }
            }
            ctx.stroke();
        };
        const shouts = (dt: number) => {
            words = words.filter((w) => (w.age += dt) < 0.9);
            for (const w of words) {
                const size = (W < 700 ? 44 : 84) * Math.min(1, w.age * 9) * (w.age > 0.7 ? 1 - (w.age - 0.7) * 4 : 1);
                ctx.save();
                ctx.translate(Math.min(W - 90, Math.max(90, w.x)), Math.max(70, w.y - w.age * 30));
                ctx.rotate((w.turn * Math.PI) / 180);
                ctx.font = `900 ${size}px ${getComputedStyle(el).getPropertyValue("--font-display")}`;
                ctx.textAlign = "center";
                ctx.lineJoin = "round";
                ctx.lineWidth = size * 0.2;
                ctx.strokeStyle = ink;
                ctx.strokeText(w.text, 0, 0);
                ctx.fillStyle = "#fff";
                ctx.fillText(w.text, 0, 0);
                ctx.restore();
            }
        };

        const place = (dt: number) => {
            const wide = W >= 1024;
            // The stage is taller than a phone; the portrait belongs in the part that shows
            const view = wide ? H : Math.min(H, window.innerHeight);
            const short = !wide && view < 740;
            const big = wide ? Math.min((H * 0.72) / CARD_H, (W * 0.36) / CARD_W) : Math.min((W * 0.62) / CARD_W, (view * (short ? 0.33 : 0.43)) / CARD_H);
            const fx = W * (wide ? 0.27 : 0.5), fy = view * (wide ? 0.52 : short ? 0.3 : 0.34);
            let moving = false;
            web.catches.forEach((c, i) => {
                const card = cards.current[i];
                if (!card) return;
                const s = near[i], to = front.current === i ? 1 : 0;
                if (still) s.x = to;
                else {
                    for (let k = 0; k < 2; k++) { s.v += ((to - s.x) * 150 - s.v * 17) * dt * 0.5; s.x += s.v * dt * 0.5; }
                    if (to === 0 && Math.abs(s.x) < 0.002 && Math.abs(s.v) < 0.02) s.x = s.v = 0;
                }
                if (s.x !== to) moving = true;
                lift[i] += ((c.held || hovered === i ? 1 : 0) - lift[i]) * Math.min(1, dt * 14);
                const k = s.x;
                const speed = c.flight < 1 ? 0 : Math.max(-26, Math.min(26, (c.x - c.px) * 2.2));
                const sway = still ? 0 : Math.sin(performance.now() / 900) * 2.2;
                const x = c.x + (fx - c.x) * k, y = c.y + (fy - c.y) * k;
                const turn = (c.tilt + c.spin + speed) * (1 - k) + (sway - 3) * k;
                const size = base * (i < LEADS ? LEAD_SIZE : 1) * (1 + lift[i] * 0.16 + (c.flight < 1 ? (1 - c.flight) * 1.4 : 0)) * (1 - k) + big * k;
                const flat = 1 + c.squash * 0.26 * Math.cos(c.squash * 9);
                card.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(size * flat).toFixed(4)},${(size / flat).toFixed(4)})`;
                card.style.zIndex = k > 0.01 ? "30" : c.held ? "12" : c.loose ? "11" : hovered === i ? "10" : i < LEADS ? "4" : "5";
                card.style.setProperty("--k", Math.max(0, Math.min(1, k)).toFixed(3));
            });
            return moving;
        };

        const tick = (now: number) => {
            frame = 0;
            const dt = Math.min(0.04, (now - last) / 1000);
            last = now;
            while (queue.length && queue[0].at <= now) {
                const c = web.catches[queue.shift()!.i];
                const side = c.hx < W / 2 ? -1 : 1;
                web.throwIn(c, { x: W / 2 + side * W * 0.8, y: c.hy + (c.hy < H / 2 ? -1 : 1) * H * 0.5 });
            }
            // A finger on a phone scrolls the page; the web feels it
            const y = window.scrollY;
            if (y !== lastY && front.current < 0) web.jolt(Math.max(-5, Math.min(5, (y - lastY) * 0.05)));
            lastY = y;
            if ((nextGust -= dt) < 0) {
                nextGust = 3 + ((now | 0) % 20) / 10;
                web.blast(W * (((now | 0) % 97) / 97), H * (((now | 0) % 61) / 61), Math.min(W, H) * 0.35, 5);
            }
            if (!thrown) web.catches.forEach((c) => { if (c.x === -9999) c.flight = 0.0001; });
            if (!still) web.step(dt);
            // Waiting to be thrown
            queue.forEach(({ i }) => { const c = web.catches[i]; c.flight = 0; c.x = c.px = c.y = c.py = -9999; });
            lines();
            shouts(dt);
            const moving = place(dt);
            if (visible && (!still || moving)) frame = requestAnimationFrame(tick);
        };
        const wakeUp = () => {
            if (frame) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        };
        wake.current = wakeUp;

        let px = 0, py = 0, grabbed: { i: number; x: number; y: number; dx: number; dy: number; moved: boolean } | null = null;
        const local = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        const which = (e: Event) => cards.current.indexOf((e.target as Element).closest?.<HTMLLIElement>(".caught") ?? null);
        const down = (e: PointerEvent) => {
            const i = which(e);
            if (i < 0 || front.current >= 0 || still || e.button !== 0) return;
            const [x, y] = local(e), c = web.catches[i];
            grabbed = { i, x, y, dx: c.x - x, dy: c.y - y, moved: false };
            [px, py] = [x, y];
        };
        const move = (e: PointerEvent) => {
            const [x, y] = local(e);
            if (e.pointerType === "mouse") hovered = grabbed ? grabbed.i : which(e);
            if (grabbed) {
                if (!grabbed.moved && Math.hypot(x - grabbed.x, y - grabbed.y) > 7) {
                    grabbed.moved = true;
                    el.setPointerCapture(e.pointerId);
                    el.toggleAttribute("data-grab", true);
                }
                if (grabbed.moved) web.catches[grabbed.i].held = { x: x + grabbed.dx, y: y + grabbed.dy };
            } else if (front.current < 0) web.brush(x, y, Math.max(-50, Math.min(50, x - px)), Math.max(-50, Math.min(50, y - py)), Math.min(150, W * 0.2));
            [px, py] = [x, y];
        };
        let dragged = false;
        const up = () => {
            if (grabbed) {
                web.catches[grabbed.i].held = null;
                dragged = grabbed.moved;
                setTimeout(() => { dragged = false; }, 0);
            }
            grabbed = null;
            el.toggleAttribute("data-grab", false);
        };
        const click = (e: MouseEvent) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } };
        const out = () => { hovered = -1; };

        const seen = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            lastY = window.scrollY;
            if (visible) wakeUp();
            if (entry.intersectionRatio > 0.3 && !thrown) {
                thrown = true;
                const now = performance.now();
                // Not in reading order: it should feel like a volley
                queue = members.map((_, i) => ({ i, at: 0 })).sort((a, b) => ((a.i * 7) % n) - ((b.i * 7) % n)).map((q, k) => ({ i: q.i, at: now + 60 + k * 95 }));
            }
        }, { threshold: [0, 0.35] });
        const size = new ResizeObserver(build);
        build();
        seen.observe(el);
        size.observe(el);
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
        el.addEventListener("pointerleave", out);
        el.addEventListener("click", click, true);
        return () => {
            cancelAnimationFrame(frame);
            seen.disconnect();
            size.disconnect();
            el.removeEventListener("pointerdown", down);
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerup", up);
            el.removeEventListener("pointercancel", up);
            el.removeEventListener("pointerleave", out);
            el.removeEventListener("click", click, true);
        };
    }, [members]);

    const person = shown >= 0 ? members[shown] : null;
    const longest = person ? Math.max(...person.name.split(" ").map((w) => w.length), 5) : 5;

    return (
        <div ref={stage} data-open={open >= 0 || undefined} className="web-stage">
            <div aria-hidden="true" className="dots absolute inset-0 text-primary opacity-30" />
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            <ul inert={open >= 0}>
                {members.map((member, i) => (
                    <li key={member.name + i} ref={(el) => { cards.current[i] = el; }} className="caught">
                        <span aria-hidden="true" className="caught-thread" />
                        <button type="button" onClick={() => show(i)} aria-haspopup="dialog" className={`caught-card ${frameOf(i < LEADS, wideBlue[i], narrowBlue[i])}`}>
                            <span className="caught-photo">
                                {photos[i]
                                    ? <span className="absolute block" style={FACES[photos[i]] ? crop(FACES[photos[i]]) : { inset: 0 }}><Image src={photos[i]} alt="" fill draggable={false} sizes="(max-width: 1023px) 70vw, 640px" className="object-cover" /></span>
                                    : <span aria-hidden="true" className="display flex h-full items-center justify-center text-[18rem] text-paper">{member.name.charAt(0)}</span>}
                            </span>
                            <span className="caught-name display">{member.name}</span>
                        </button>
                        <span className={`caught-role ${i < LEADS ? "bg-primary text-[var(--on-primary)]" : "bg-ink text-paper"}`}>{member.role}</span>
                    </li>
                ))}
            </ul>
            {/* Closing on a click anywhere is a shortcut; the button and Escape do the same */}
            <div role="dialog" aria-label={person?.name} inert={open < 0} onClick={(e) => { if (!(e.target as Element).closest("a")) show(-1); }} className={`web-front ${toneOf(shown < LEADS, wideBlue[Math.max(0, shown)], narrowBlue[Math.max(0, shown)])}`}>
                <span aria-hidden="true" className="web-rays" />
                {person && (
                    <div key={shown} className="web-info">
                        <p className="cut-tag web-in inline-block bg-ink py-2.5 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper md:text-3xl">{person.role}</p>
                        <h2 className="display web-name" style={{ "--fit": (longest * 0.47).toFixed(2) } as React.CSSProperties}>{person.name.split(" ").map((word, w) => <span key={w} className="web-in block" style={{ animationDelay: `${0.08 + w * 0.07}s` }}>{word} </span>)}</h2>
                        <div className="web-in mt-4 md:mt-6" style={{ animationDelay: "0.24s" }}><SocialLinks name={person.name} socials={person.socials} /></div>
                    </div>
                )}
                <button ref={closer} type="button" aria-label="Close" className="absolute right-4 top-20 z-40 bg-ink p-3 text-paper transition-colors hover:bg-accent hover:text-ink md:right-8 md:top-24"><X className="h-7 w-7" /></button>
            </div>
        </div>
    );
};
