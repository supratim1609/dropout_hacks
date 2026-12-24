"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { TeamMember } from "../lib/googleSheets";

interface TeamSphereProps {
    members: TeamMember[];
    className?: string;
    radiusScale?: number;
}

const TEXT_TAGS = [
    "BUILD", "SHIP", "CODE", "HACK", "DEBUG",
    "DEPLOY", "PUSH", "MERGE", "COMMIT", "FORK",
    "SPRINT", "MVP", "SHIP IT", "DEMO", "PITCH",
    "GRIND", "CAFFEINE", "3AM", "COMPILE", "EXECUTE"
];

const LEADS = ["supratim", "diptish", "sourodeep"];

/** Spread faces evenly through the tags, then lay everything on a Fibonacci sphere. */
const arrange = (members: TeamMember[]) => {
    const faces = members.map((m) => ({ member: m as TeamMember | null, text: m.name }));
    const items = TEXT_TAGS.map((text) => ({ member: null as TeamMember | null, text }));
    const gap = (items.length + faces.length) / Math.max(1, faces.length);
    faces.forEach((face, i) => items.splice(Math.round(i * gap + gap / 2), 0, face));
    const golden = Math.PI * (3 - Math.sqrt(5));
    return items.map((item, i) => {
        const y = 1 - (i / (items.length - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        return { ...item, x: Math.cos(golden * i) * r, y, z: Math.sin(golden * i) * r };
    });
};

export const TeamSphere = ({ members, className = "", radiusScale = 1 }: TeamSphereProps) => {
    const router = useRouter();
    const items = useMemo(() => arrange(members), [members]);
    const box = useRef<HTMLDivElement>(null);
    const nodes = useRef<(HTMLElement | null)[]>([]);
    const motion = useRef({ rx: 0.25, ry: 0, vx: 0, vy: 0, drag: false, moved: 0, px: 0, py: 0, hover: -1 });
    const push = useRef<{ x: number; y: number }[]>([]);
    const placed = useRef<{ x: number; y: number }[]>([]);

    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        push.current = items.map(() => ({ x: 0, y: 0 }));
        placed.current = items.map(() => ({ x: 0, y: 0 }));
        let frame = 0;
        let grow = still ? 1 : 0.25;

        // Positions are written straight to the DOM; React does not re-render per frame
        const tick = () => {
            const m = motion.current;
            grow += (1 - grow) * 0.05;
            if (!m.drag) {
                m.rx += m.vx;
                m.ry += m.vy + (m.hover < 0 && !still ? 0.0028 : 0);
                m.vx *= 0.95;
                m.vy *= 0.95;
            }
            const radius = el.clientWidth * 0.41 * radiusScale * grow;
            const [sx, cx, sy, cy] = [Math.sin(m.rx), Math.cos(m.rx), Math.sin(m.ry), Math.cos(m.ry)];
            items.forEach((item, i) => {
                const node = nodes.current[i];
                const kick = push.current[i];
                if (!node || !kick) return;
                kick.x *= 0.9;
                kick.y *= 0.9;
                const x1 = item.x * cy - item.z * sy;
                const z1 = item.z * cy + item.x * sy;
                const y1 = item.y * cx - z1 * sx;
                const z = z1 * cx + item.y * sx;
                const x = x1 * radius + kick.x;
                const y = y1 * radius + kick.y;
                placed.current[i] = { x, y };
                const hot = m.hover === i;
                const scale = (0.78 + z * 0.34) * (hot ? 1.5 : 1);
                node.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
                node.style.opacity = hot ? "1" : (0.62 + z * 0.4).toFixed(2);
                node.style.zIndex = String(hot ? 300 : Math.round(100 + z * 90));
            });
            frame = requestAnimationFrame(tick);
        };
        const seen = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting) frame = requestAnimationFrame(tick);
        });
        seen.observe(el);
        return () => {
            seen.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [items, radiusScale]);

    const down = (e: React.PointerEvent) => {
        Object.assign(motion.current, { drag: true, moved: 0, px: e.clientX, py: e.clientY, vx: 0, vy: 0 });
    };
    const move = (e: React.PointerEvent) => {
        const m = motion.current;
        if (!m.drag) return;
        const dx = e.clientX - m.px;
        const dy = e.clientY - m.py;
        m.px = e.clientX;
        m.py = e.clientY;
        m.moved += Math.abs(dx) + Math.abs(dy);
        m.vy = -dx * 0.005;
        m.vx = dy * 0.005;
        m.ry += m.vy;
        m.rx += m.vx;
    };
    const up = () => {
        motion.current.drag = false;
    };

    /** A click scatters whatever is near it. */
    const scatter = (e: React.MouseEvent) => {
        const rect = box.current?.getBoundingClientRect();
        if (!rect || motion.current.moved > 6) return;
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        placed.current.forEach((p, i) => {
            const d = Math.hypot(p.x - x, p.y - y) || 1;
            const force = Math.max(0, 170 - d) * 1.1;
            push.current[i].x += ((p.x - x) / d) * force;
            push.current[i].y += ((p.y - y) / d) * force;
        });
    };

    return (
        <div
            ref={box}
            className={`relative select-none ${className}`}
            style={{ touchAction: "pan-y" }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerLeave={up}
            onPointerCancel={up}
            onClick={scatter}
        >
            {items.map((item, i) => {
                const isLead = LEADS.some((lead) => item.text.toLowerCase().includes(lead));
                return item.member ? (
                    <button
                        key={item.text + i}
                        ref={(n) => { nodes.current[i] = n; }}
                        aria-label={item.text}
                        className={`absolute left-1/2 top-1/2 flex items-center justify-center overflow-hidden rounded-full border-[3px] border-ink bg-primary font-display font-black text-[var(--on-primary)] ${isLead ? "h-20 w-20 text-4xl md:h-32 md:w-32 md:text-6xl" : "h-14 w-14 text-2xl md:h-22 md:w-22 md:text-4xl"}`}
                        onPointerEnter={(e) => { if (e.pointerType === "mouse") motion.current.hover = i; }}
                        onPointerLeave={() => { motion.current.hover = -1; }}
                        onClick={(e) => {
                            if (motion.current.moved > 6) return;
                            e.stopPropagation();
                            router.push("/team");
                        }}
                    >
                        <span aria-hidden="true" className="absolute">{item.text.charAt(0)}</span>
                        {item.member.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={item.member.image}
                                alt="Member"
                                loading="lazy"
                                draggable={false}
                                referrerPolicy="no-referrer"
                                className="relative h-full w-full object-cover"
                                onError={(e) => { e.currentTarget.style.display = "none"; }}
                            />
                        )}
                    </button>
                ) : (
                    <span
                        key={item.text}
                        ref={(n) => { nodes.current[i] = n; }}
                        className="absolute left-1/2 top-1/2 whitespace-nowrap font-display text-3xl font-black leading-none md:text-5xl"
                    >
                        {item.text}
                    </span>
                );
            })}
        </div>
    );
};
