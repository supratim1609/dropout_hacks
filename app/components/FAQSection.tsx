"use client";

import React, { useEffect, useRef } from "react";
import { HalftoneEdge } from "./ui/HalftoneEdge";

const faqs = [
    {
        q: "Do I need a team?",
        a: "You can hack in a team of 2 to 5. We'll have team building events if you're a lone wolf looking for a pack."
    },
    {
        q: "Will there be food?",
        a: "We will keep you fed and hydrated. Pizza, snacks, and caffeine in unlimited supply."
    },
    {
        q: "Can beginners join?",
        a: "Absolutely. We have a beginner track and mentors to help you level up."
    },
    {
        q: "What should I bring?",
        a: "Laptop, charger, toiletries (if you plan to stay overnight), and your spidey senses."
    },
    {
        q: "Is it Free?",
        a: "100% free. No hidden fees to enter the Multiverse. Just bring your skills."
    },
];

/** Card ink, answer-bubble ink, and how far each card hangs below the strand */
const CARDS = [
    { tone: "bg-ink text-paper", bubble: "bg-paper text-ink", drop: 54 },
    { tone: "bg-paper text-ink", bubble: "bg-ink text-paper", drop: 104 },
    { tone: "bg-primary text-[var(--on-primary)]", bubble: "bg-paper text-ink", drop: 66 },
    { tone: "bg-accent text-ink", bubble: "bg-ink text-paper", drop: 118 },
    { tone: "bg-ink text-paper", bubble: "bg-accent text-ink", drop: 60 },
];
const CUTS = ["cut-a", "cut-b", "cut-c"];

export const FAQSection = () => {
    const deck = useRef<HTMLDivElement>(null);
    const cards = useRef<(HTMLLIElement | null)[]>([]);

    useEffect(() => {
        const el = deck.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const swing = faqs.map((_, i) => ({ a: 0, v: 0, k: 34 + i * 5 }));
        let frame = 0, last = 0, left = el.scrollLeft, top = window.scrollY;

        // Every card is a pendulum. The loop stops itself once they have all come to rest.
        const tick = (now: number) => {
            const dt = Math.min(0.033, (now - last) / 1000);
            last = now;
            const push = (el.scrollLeft - left) * 0.55 + (window.scrollY - top) * 0.07;
            left = el.scrollLeft;
            top = window.scrollY;
            let busy = push !== 0;
            swing.forEach((s, i) => {
                s.v += Math.max(-26, Math.min(26, push)) * (i % 2 ? 1 : 0.8) - s.a * s.k * dt;
                s.v *= Math.exp(-dt * 1.7);
                s.a = Math.max(-16, Math.min(16, s.a + s.v * dt));
                if (Math.abs(s.a) > 0.03 || Math.abs(s.v) > 0.1) busy = true;
                const node = cards.current[i];
                if (node) node.style.transform = `rotate(${s.a.toFixed(3)}deg)`;
            });
            frame = busy ? requestAnimationFrame(tick) : 0;
        };
        let onScreen = false;
        const wake = () => {
            if (frame || !onScreen) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        };
        const brush = (e: PointerEvent) => {
            const i = cards.current.findIndex((node) => node?.contains(e.target as Node));
            if (i < 0 || e.pointerType !== "mouse" || !e.movementX) return;
            swing[i].v += Math.max(-3, Math.min(3, e.movementX * 0.35));
            wake();
        };
        const seen = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            top = window.scrollY;
            wake();
        });
        let grab: { x: number; left: number } | null = null;
        const down = (e: PointerEvent) => { if (e.pointerType === "mouse") grab = { x: e.clientX, left: el.scrollLeft }; };
        const drag = (e: PointerEvent) => { if (grab) el.scrollLeft = grab.left - (e.clientX - grab.x); };
        const up = () => { grab = null; };
        seen.observe(el);
        el.addEventListener("scroll", wake, { passive: true });
        window.addEventListener("scroll", wake, { passive: true });
        el.addEventListener("pointermove", brush, { passive: true });
        el.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", drag, { passive: true });
        window.addEventListener("pointerup", up);
        return () => {
            cancelAnimationFrame(frame);
            seen.disconnect();
            el.removeEventListener("scroll", wake);
            window.removeEventListener("scroll", wake);
            el.removeEventListener("pointermove", brush);
            el.removeEventListener("pointerdown", down);
            window.removeEventListener("pointermove", drag);
            window.removeEventListener("pointerup", up);
        };
    }, []);

    return (
        <section id="faq" className="relative z-10 overflow-hidden bg-secondary text-ink">
            <div className="dots dots-fade-tr absolute inset-0 opacity-20" />

            {/* On wide screens the cards swing past in front of the headline */}
            <div className="relative lg:min-h-[43rem]">
                <div className="mx-auto max-w-[1560px] px-5 pt-14 md:px-10 lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2 lg:pt-0">
                    <p className="cut-tag mb-5 inline-block bg-ink py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">CLASSIFIED INTEL</p>
                    <h2 className="display text-[clamp(8.5rem,24vw,24rem)]">FAQS</h2>
                    <p className="mt-6 text-base font-bold lg:mt-12">← Swipe or Scroll →</p>
                </div>

                <div ref={deck} tabIndex={0} role="region" aria-label="FAQS" className="hide-scrollbar relative overflow-x-auto overflow-y-hidden">
                    <div className="relative w-max pl-5 pr-5 md:pl-10 lg:pl-[max(43vw,calc((100vw-1560px)/2+41rem))] lg:pr-16">
                        <svg aria-hidden="true" viewBox="0 0 1000 60" preserveAspectRatio="none" className="absolute left-0 top-0 h-[60px] w-full">
                            <path d="M0 6 Q 500 66 1000 6" fill="none" stroke="var(--color-paper)" strokeWidth="4" vectorEffect="non-scaling-stroke" />
                        </svg>
                        <ul className="relative flex items-start gap-5 pb-14 md:gap-7">
                            {faqs.map((faq, i) => {
                                const { tone, bubble, drop } = CARDS[i % CARDS.length];
                                return (
                                    <li key={faq.q} ref={(n) => { cards.current[i] = n; }} className="w-[78vw] max-w-[400px] shrink-0 origin-top select-none will-change-transform">
                                        <span aria-hidden="true" className="mx-auto mt-6 block w-1 bg-paper" style={{ height: drop }} />
                                        <div className={`${tone} ${CUTS[i % 3]} flex min-h-[29rem] flex-col justify-between gap-8 px-7 pb-8 pt-9`}>
                                            <h3 className="display text-[clamp(4rem,5.4vw,5.6rem)]">{faq.q}</h3>
                                            <div className={`bubble relative ${bubble} px-6 py-5`}>
                                                <p className="text-[1.15rem] font-semibold leading-snug">{faq.a}</p>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </div>
            <HalftoneEdge color="var(--color-primary)" className="relative -mb-px" />
        </section>
    );
};
