"use client";

import React, { useRef } from "react";
import { HalftoneEdge } from "./ui/HalftoneEdge";
import { Tilt } from "./ui/Tilt";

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

const TONES = ["bg-ink text-paper", "bg-paper text-ink", "bg-accent text-ink"];
const CUTS = ["cut-a", "cut-b", "cut-c"];

export const FAQSection = () => {
    const deck = useRef<HTMLUListElement>(null);
    const grab = useRef<{ x: number; left: number } | null>(null);

    return (
        <section id="faq" className="relative overflow-hidden bg-secondary text-ink">
            <div className="dots dots-fade-tr absolute inset-0 opacity-20" />
            <div className="relative mx-auto max-w-[1560px] px-5 pt-16 md:px-10 md:pt-24">
                <p className="cut-tag mb-5 inline-block bg-ink py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">CLASSIFIED INTEL</p>
                <h2 className="display text-[clamp(6rem,20vw,19rem)]">FAQS</h2>
            </div>

            <ul
                ref={deck}
                tabIndex={0}
                aria-label="FAQS"
                className="hide-scrollbar relative mt-6 flex gap-4 overflow-x-auto px-5 py-6 md:gap-5 md:px-10 min-[1560px]:pl-[calc((100vw-1560px)/2+2.5rem)]"
                onPointerDown={(e) => {
                    if (e.pointerType === "mouse" && deck.current) grab.current = { x: e.clientX, left: deck.current.scrollLeft };
                }}
                onPointerMove={(e) => {
                    if (grab.current && deck.current) deck.current.scrollLeft = grab.current.left - (e.clientX - grab.current.x);
                }}
                onPointerUp={() => { grab.current = null; }}
                onPointerLeave={() => { grab.current = null; }}
            >
                {faqs.map((faq, i) => (
                    <li key={faq.q} className="w-[82vw] max-w-[430px] shrink-0 select-none">
                        <Tilt className="h-full">
                            <div className={`${TONES[i % 3]} ${CUTS[i % 3]} relative flex h-full min-h-[24rem] flex-col justify-between gap-10 overflow-hidden px-8 py-9`}>
                                <span aria-hidden="true" className="display absolute -bottom-16 -right-3 text-[22rem] opacity-10">?</span>
                                <h3 className="display relative text-[3.6rem] md:text-7xl">{faq.q}</h3>
                                <p className="relative text-xl font-medium leading-snug">{faq.a}</p>
                            </div>
                        </Tilt>
                    </li>
                ))}
            </ul>

            <p className="relative mx-auto mt-4 max-w-[1560px] px-5 text-base font-bold md:px-10">← Swipe or Scroll →</p>
            <HalftoneEdge color="var(--color-primary)" className="relative -mb-px mt-12" />
        </section>
    );
};
