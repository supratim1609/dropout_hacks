"use client";

import React, { useEffect, useRef } from "react";

const STORY = [
    "Dropout Hacks isn't just another hackathon. It's a collision of universes. We're gathering the brightest minds in Kolkata to build solutions that defy the laws of physics (and legacy code).",
    "Whether you're a Web3 wizard, an AI alchemist, or a Hardware hero, this is your portal to glory. No sleep, unlimited coffee, and prizes that are literally out of this world.",
];

/** One headline per universe: start offset (vw, svh), scale and lean. Red, blue and yellow light add up to white. */
const PLATES = [
    { ink: "text-primary", x: -46, y: -20, scale: 1.7, turn: -11 },
    { ink: "text-secondary", x: 48, y: 14, scale: 1.45, turn: 9 },
    { ink: "text-accent", x: -8, y: 46, scale: 0.55, turn: 4 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const Title = () => <>WHAT IS <br />DROPOUT <br className="md:hidden" />HACKS?</>;

/** Three universes slide into register and become one headline, then the story lights up as it is read. */
export const AboutSection = () => {
    const track = useRef<HTMLDivElement>(null);
    const plates = useRef<(HTMLSpanElement | null)[]>([]);
    const final = useRef<HTMLHeadingElement>(null);
    const story = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const words = Array.from(story.current?.querySelectorAll<HTMLElement>("[data-word]") ?? []);
        let frame = 0;
        let lit = -1;
        let shown = -1;

        const draw = () => {
            frame = 0;
            const box = track.current?.getBoundingClientRect();
            const read = story.current?.getBoundingClientRect();
            if (!box || !read) return;
            const vh = window.innerHeight;

            // 0 as the section appears, 1 while it is still pinned
            const p = clamp01((vh - box.top) / (box.height * 0.86));
            if (p !== shown) {
                shown = p;
                const apart = Math.pow(1 - clamp01(p / 0.92), 1.7);
                plates.current.forEach((node, i) => {
                    if (!node) return;
                    const { x, y, scale, turn } = PLATES[i];
                    node.style.transform = `translate3d(${(x * apart).toFixed(2)}vw, ${(y * apart).toFixed(2)}svh, 0) rotate(${(turn * apart).toFixed(2)}deg) scale(${(1 + (scale - 1) * apart).toFixed(4)})`;
                    node.style.visibility = p >= 0.93 ? "hidden" : "visible";
                });
                if (final.current) {
                    const hit = clamp01((p - 0.92) / 0.08);
                    final.current.style.opacity = p >= 0.92 ? "1" : "0";
                    final.current.style.transform = `scale(${(1.045 - 0.045 * hit).toFixed(4)})`;
                }
            }

            const count = Math.round(clamp01((vh * 0.82 - read.top) / (read.height + vh * 0.22)) * words.length);
            if (count !== lit) {
                words.forEach((word, i) => { if (i < count !== i < lit || lit < 0) word.style.opacity = i < count ? "1" : "0.24"; });
                lit = count;
            }
        };
        const queue = () => { frame ||= requestAnimationFrame(draw); };
        draw();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", queue);
            window.removeEventListener("resize", queue);
        };
    }, []);

    const type = "display text-center text-[clamp(6rem,min(17.5vw,37svh),24rem)] leading-[0.82]";
    return (
        <section className="relative z-10 bg-ink text-paper motion-safe:-mt-[20svh]">
            <div ref={track} className="relative h-[210svh] motion-reduce:h-auto">
                <div className="sticky top-0 flex h-svh items-center justify-center overflow-x-clip motion-reduce:h-auto motion-reduce:py-24">
                    <div className="isolate grid place-items-center [&>*]:[grid-area:1/1]">
                        {PLATES.map((plate, i) => (
                            <span key={plate.ink} ref={(n) => { plates.current[i] = n; }} aria-hidden="true" className={`${type} ${plate.ink} mix-blend-screen will-change-transform motion-reduce:hidden`}>
                                <Title />
                            </span>
                        ))}
                        <h2 ref={final} className={`${type} misprint motion-safe:opacity-0`}><Title /></h2>
                    </div>
                </div>
            </div>

            <div className="mx-auto grid max-w-[1560px] gap-x-20 gap-y-10 px-5 pb-[22svh] pt-6 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
                <div className="lg:sticky lg:top-32 lg:self-start">
                    <p className="cut-tag mb-6 inline-block bg-accent py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-ink">ORIGIN STORY</p>
                    <p className="max-w-[18ch] font-display text-[clamp(2.6rem,4.4vw,4.6rem)] font-black italic leading-[0.98] text-accent">
                        &quot;With great code comes great responsibility.&quot; - Uncle Ben (probably)
                    </p>
                </div>
                <div ref={story} className="space-y-[0.9em] text-[clamp(1.55rem,2.75vw,2.75rem)] font-semibold leading-[1.28] tracking-[-0.015em]">
                    {STORY.map((text) => (
                        <p key={text}>
                            {text.split(" ").map((word, i) => (
                                <React.Fragment key={i}><span data-word className="transition-opacity duration-300">{word}</span>{" "}</React.Fragment>
                            ))}
                        </p>
                    ))}
                </div>
            </div>
        </section>
    );
};
