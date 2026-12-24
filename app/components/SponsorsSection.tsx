import React from "react";
import Image from "next/image";
import { SPONSORS } from "@/app/data/sponsors";
import { HalftoneEdge } from "./ui/HalftoneEdge";

/** Comic-page layout: a splash panel for the first sponsor, then rows of four and three. */
const panelSpan = (i: number) => {
    if (i === 0) return "col-span-12 h-56 md:h-[22rem]";
    if (i < 5) return "col-span-6 h-40 md:h-60 lg:col-span-3";
    return "col-span-6 last:col-span-12 h-40 md:h-64 lg:col-span-4 lg:last:col-span-4";
};

export const SponsorsSection = () => {
    return (
        <section className="relative overflow-hidden bg-paper text-ink">
            <div className="mx-auto max-w-[1560px] px-5 pt-16 md:px-10 md:pt-24">
                <h2 className="display display-section">OUR SPONSORS</h2>
                <p className="cut-tag mt-6 inline-block bg-accent py-2 pl-4 pr-6 font-display text-2xl font-black leading-none md:text-3xl">THE ALLIANCE ASSEMBLES!</p>

                <ul className="mt-10 grid grid-cols-12 gap-1.5 bg-ink p-1.5 md:gap-2.5 md:p-2.5">
                    {SPONSORS.map((sponsor, i) => (
                        <li key={sponsor.name} className={`group relative overflow-hidden ${sponsor.innerBgClass ?? "bg-white"} ${panelSpan(i)}`}>
                            <div className="dots dots-fade-bl absolute inset-0 text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-70" />
                            <div className={`absolute transition-transform duration-500 ease-drop group-hover:scale-105 ${i === 0 ? "inset-10 md:inset-16" : "inset-5 md:inset-8"}`}>
                                <Image
                                    src={sponsor.logo}
                                    alt={`${sponsor.name} Logo`}
                                    fill
                                    sizes={i === 0 ? "(max-width: 768px) 90vw, 900px" : "(max-width: 1024px) 45vw, 400px"}
                                    className="object-contain"
                                />
                            </div>
                        </li>
                    ))}
                </ul>

                <p className="mt-6 flex items-center gap-2.5 text-base font-bold">
                    <span className="h-3 w-3 rotate-45 bg-[#12a150]" />
                    Link Status: ONLINE
                </p>
            </div>
            <HalftoneEdge color="var(--color-secondary)" className="relative -mb-px mt-14" />
        </section>
    );
};
