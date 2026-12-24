"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useMultiverse } from "@/app/context/MultiverseContext";
import type { SwingScene } from "@/app/lib/three/swingScene";
import { HalftoneEdge } from "./ui/HalftoneEdge";
import { Tilt } from "./ui/Tilt";

const timelinePhases = [
    {
        id: 1,
        date: "JAN 16",
        title: "PORTAL OPENS",
        description: "Registration begins. The multiverse gates open for the top 1% of builders.",
        tone: "bg-primary text-[var(--on-primary)]",
        cut: "cut-a",
        drop: "lg:pt-16",
    },
    {
        id: 2,
        date: "FEB 2026",
        title: "TRANSMISSION INCOMING",
        description: "Secret sessions detected. Workshops on [REDACTED]. Training modules loading...",
        tone: "bg-secondary text-ink",
        cut: "cut-b",
        drop: "lg:pt-40",
    },
    {
        id: 3,
        date: "MARCH 15",
        title: "FINAL RECON",
        description: "Round 1 results out. RSVP for offline finals. Final briefing before the dimensional leap.",
        tone: "bg-paper text-ink",
        cut: "cut-c",
        drop: "lg:pt-64",
    },
    {
        id: 4,
        date: "MARCH 28",
        title: "THE ENDGAME",
        description: "The main convergence. 48 hours of pure building, pizza, and prizes in Kolkata.",
        tone: "bg-accent text-ink",
        cut: "cut-a",
        drop: "lg:pt-[22rem]",
    },
];

/** Hanging cards: shown when motion is reduced or WebGL is missing */
const TimelineCards = () => {
    const board = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({ target: board, offset: ["start 0.85", "end 0.75"] });
    const eased = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
    const draw = useTransform(eased, [0, 1], [0, 1]);
    const strandClip = useTransform(draw, (v) => `inset(-120px ${(1 - v) * 112 - 12}% -120px -12%)`);

    return (
        <div className="relative overflow-hidden bg-ink text-paper">
            <div className="relative mx-auto max-w-[1560px] px-5 pb-24 pt-16 md:px-10 md:pt-24">
                <h2 className="display display-section misprint">THE ROADMAP</h2>
                <p className="mt-5 text-xl font-semibold text-paper/85 md:text-2xl">Collect the pieces. Solve the puzzle.</p>

                <ol ref={board} className="relative mt-12 grid gap-10 pl-9 lg:mt-20 lg:grid-cols-4 lg:gap-5 lg:pl-0">
                    {/* The strand every phase hangs from: a sagging diagonal on wide screens, a plumb line on phones */}
                    <motion.svg aria-hidden="true" viewBox="0 0 1000 384" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-[24rem] w-full overflow-visible lg:block" style={{ clipPath: strandClip }}>
                        <path d="M-70 -72 Q 50 -14 125 4 Q 250 76 375 100 Q 500 172 625 196 Q 750 268 875 292 Q 980 350 1070 366" fill="none" stroke="var(--color-paper)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                    </motion.svg>
                    <motion.span aria-hidden="true" className="absolute bottom-0 left-2 top-0 w-1 origin-top bg-paper lg:hidden" style={{ scaleY: draw }} />

                    {timelinePhases.map((phase, i) => (
                        <li key={phase.id} className={`relative ${phase.drop}`}>
                            <motion.div
                                initial={{ y: -110, rotate: i % 2 ? 5 : -5, opacity: 0 }}
                                whileInView={{ y: 0, rotate: 0, opacity: 1 }}
                                viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                                transition={{ type: "spring", stiffness: 90, damping: 11, delay: i * 0.09 }}
                                style={{ transformOrigin: "50% 0%" }}
                                className="relative"
                            >
                                <span aria-hidden="true" className="absolute -left-7 top-8 h-1 w-8 bg-paper lg:-top-[60px] lg:left-1/2 lg:h-[66px] lg:w-[3px]" />
                                <Tilt>
                                    <div className={`${phase.cut} ${phase.tone} relative overflow-hidden px-7 pb-9 pt-8 lg:min-h-[25rem]`}>
                                        <div className="dots dots-fade-tr absolute inset-0 opacity-25" />
                                        <div className="relative flex h-full flex-col">
                                            <span className="font-display text-2xl font-black leading-none">PHASE 0{phase.id}</span>
                                            <p className="display mt-3 text-[clamp(4rem,5.4vw,5.6rem)]">{phase.date}</p>
                                            <h3 className="mt-6 font-display text-3xl font-black leading-[0.95]">{phase.title}</h3>
                                            <p className="mt-3 text-[1.05rem] font-medium leading-snug">{phase.description}</p>
                                        </div>
                                    </div>
                                </Tilt>
                            </motion.div>
                        </li>
                    ))}
                </ol>
            </div>
            <HalftoneEdge color="var(--color-primary)" className="relative -mb-px" />
        </div>
    );
};

const LEGS = timelinePhases.length + 1;

export const TimelineSection = () => {
    const { dimension } = useMultiverse();
    const track = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<SwingScene | null>(null);
    const paletteRef = useRef(dimension.colors);
    const [failed, setFailed] = useState(false);
    /** 0 is the title, 1 to 4 are the phases, -1 is mid-swing */
    const [stop, setStop] = useState(0);

    useEffect(() => {
        paletteRef.current = dimension.colors;
        sceneRef.current?.setPalette(dimension.colors);
    }, [dimension]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const section = track.current;
        if (!canvas || !section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let gone = false;
        let cleanup = () => {};

        const scroll = () => {
            const p = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - window.innerHeight)));
            sceneRef.current?.setProgress(p);
            section.style.setProperty("--ride", p.toFixed(4));
            const raw = p * LEGS;
            const near = Math.round(raw - 0.1);
            setStop(near < LEGS && raw - near > -0.12 && raw - near < 0.36 ? near : -1);
        };
        scroll();
        window.addEventListener("scroll", scroll, { passive: true });

        const boot = async () => {
            const { SwingScene } = await import("@/app/lib/three/swingScene");
            const font = getComputedStyle(canvas).fontFamily;
            await document.fonts.load(`900 100px ${font}`, "JANFEBMARCH 0123456789");
            if (gone) return;
            const scene = new SwingScene(canvas, {
                palette: paletteRef.current,
                dates: timelinePhases.map((phase) => phase.date),
                font,
                compact: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
            });
            cleanup = () => scene.dispose();
            await scene.warm();
            if (gone) return;
            sceneRef.current = scene;
            scene.setPalette(paletteRef.current);
            const measure = () => scene.resize(canvas.clientWidth, canvas.clientHeight);
            const point = (e: PointerEvent) => scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
            measure();
            scroll();
            const sizes = new ResizeObserver(measure);
            sizes.observe(canvas);
            let onScreen = false;
            const run = () => (onScreen && !document.hidden ? scene.start() : scene.stop());
            const seen = new IntersectionObserver(([entry]) => {
                onScreen = entry.isIntersecting;
                run();
            });
            seen.observe(section);
            window.addEventListener("pointermove", point, { passive: true });
            document.addEventListener("visibilitychange", run);
            cleanup = () => {
                sizes.disconnect();
                seen.disconnect();
                window.removeEventListener("pointermove", point);
                document.removeEventListener("visibilitychange", run);
                scene.dispose();
                sceneRef.current = null;
            };
        };
        // Built while the visitor is still in the section above
        const ahead = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            ahead.disconnect();
            boot().catch(() => !gone && setFailed(true));
        }, { rootMargin: "250% 0px" });
        ahead.observe(section);

        return () => {
            gone = true;
            ahead.disconnect();
            window.removeEventListener("scroll", scroll);
            cleanup();
        };
    }, []);

    const rideTo = (leg: number) => {
        const section = track.current;
        if (!section) return;
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + ((leg + 0.06) / LEGS) * (section.offsetHeight - window.innerHeight), behavior: "smooth" });
    };

    return (
        <section id="roadmap" className="relative scroll-mt-0 bg-ink text-paper">
            {failed ? <TimelineCards /> : (
                <>
                    <div className="hidden motion-reduce:block"><TimelineCards /></div>
                    <div ref={track} className="relative -mb-[38svh] h-[620svh] motion-reduce:hidden">
                        <div className="sticky top-0 h-svh overflow-hidden">
                            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full font-display" />
                            <div aria-hidden="true" className={`absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_0%_100%,var(--color-ink)_25%,transparent)] transition-opacity duration-500 ${stop < 0 ? "opacity-0" : "opacity-90"}`} />

                            <div className={`absolute inset-x-0 bottom-0 mx-auto max-w-[1560px] px-5 pb-24 transition-[opacity,translate] duration-500 ease-drop md:px-10 ${stop === 0 ? "" : "-translate-y-16 opacity-0"}`}>
                                <h2 className="display misprint text-[clamp(5.2rem,min(17vw,36svh),19rem)]">THE ROADMAP</h2>
                                <p className="mt-4 text-xl font-semibold md:text-2xl">Collect the pieces. Solve the puzzle.</p>
                            </div>

                            <ol className="absolute inset-x-0 bottom-0 mx-auto h-0 max-w-[1560px]">
                                {timelinePhases.map((phase) => (
                                    <li key={phase.id} className={`pointer-events-none absolute bottom-28 left-5 right-5 max-w-xl transition-[opacity,translate] ease-drop md:left-10 ${stop === phase.id ? "duration-700" : "translate-y-14 opacity-0 duration-300"}`}>
                                        <span className={`cut-tag inline-block py-2 pl-4 pr-6 font-display text-2xl font-black leading-none ${phase.tone}`}>PHASE 0{phase.id}</span>
                                        <p className="sr-only">{phase.date}</p>
                                        <h3 className="display mt-4 text-[clamp(3rem,min(5.6vw,10svh),5.6rem)]">{phase.title}</h3>
                                        <p className="mt-3 max-w-[42ch] text-lg font-medium leading-snug md:text-xl">{phase.description}</p>
                                    </li>
                                ))}
                            </ol>

                            {/* The strand: one knot per phase */}
                            <nav aria-label="Roadmap phases" inert={stop === 0} style={{ opacity: stop === 0 ? 0 : "clamp(0, (0.875 - var(--ride, 0)) * 25, 1)" }} className={`absolute inset-x-0 bottom-8 mx-auto max-w-[1560px] px-5 transition-opacity duration-500 md:px-10`}>
                                <div className="relative flex w-64 items-center justify-between md:w-96">
                                    <span className="absolute inset-x-4 h-[3px] bg-paper/35" />
                                    <span className="absolute inset-x-4 h-[3px] origin-left bg-paper" style={{ transform: `scaleX(clamp(0, (var(--ride, 0) * ${LEGS} - 1) / ${LEGS - 2}, 1))` }} />
                                    {timelinePhases.map((phase) => (
                                        <button key={phase.id} type="button" aria-label={phase.title} aria-current={stop === phase.id ? "step" : undefined} onClick={() => rideTo(phase.id)} className="group relative flex h-11 w-8 items-center justify-center">
                                            <span className={`block rotate-45 border-[3px] border-paper transition-all duration-300 group-hover:bg-paper ${stop === phase.id ? `h-6 w-6 ${phase.tone}` : "h-4 w-4 bg-ink"}`} />
                                        </button>
                                    ))}
                                </div>
                            </nav>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};
