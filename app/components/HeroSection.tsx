"use client";

import React, { useRef } from "react";
import { Terminal } from "lucide-react";
import { DanglingSpidey } from "./DanglingSpidey";
import { DateRevealCard } from "./DateRevealCard";
import { HeroCanvas } from "./HeroCanvas";
import { SliderButton } from "./SliderButton";
import { useMultiverse } from "@/app/context/MultiverseContext";
import { multiverseAudio } from "@/app/lib/multiverseAudio";

export const HeroSection = () => {
    const { dimension } = useMultiverse();
    const track = useRef<HTMLElement>(null);

    return (
        <section ref={track} className="relative">
            <div className="sticky top-0 h-svh overflow-hidden">
                <HeroCanvas track={track} />
            </div>

            <div data-hero-copy className="pointer-events-none relative -mt-[100svh] flex min-h-svh flex-col justify-end" style={{ opacity: "calc(1.15 - var(--dive, 0) * 2.8)" }}>
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_16svh,var(--color-ink)_52svh,var(--color-ink)_70%,transparent)] opacity-75 lg:hidden" />
                <DanglingSpidey className="absolute -top-10 right-[4%] z-10 hidden xl:block" width={130} height={182} />

                <div className="relative mx-auto w-full max-w-[1560px] px-5 pb-8 pt-[33svh] md:px-10 md:pb-10 lg:pt-24">
                        <p className="mb-4 text-sm font-semibold text-paper/80">
                            TIMELINE REBOOT 2.0 // {dimension.tagline}
                        </p>
                        <p className="cut-tag mb-4 inline-block bg-accent py-2 pl-4 pr-6 font-display text-[clamp(1rem,5vw,1.25rem)] font-black uppercase leading-none text-ink md:text-2xl">
                            ⚡ KOLKATA&apos;S PREMIER MULTIVERSE BUILDATHON
                        </p>
                        <h1 className="display text-[clamp(4.4rem,min(12.6vw,19.5svh),14rem)] text-paper">
                            <span className="misprint block">HACK INTO</span>{" "}
                            <span className="misprint block">THE MULTIVERSE</span>
                        </h1>
                        <div className="mt-5 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                        <div>
                        <p className="max-w-2xl text-lg leading-relaxed text-paper/90 md:text-xl">
                            Reality shattered. We&apos;re rebuilding the timeline bigger, louder, and bolder. <br className="hidden sm:block" />
                            <span className="font-bold text-accent">48 Hours</span> of dimension-bending code, wild ideas, and unfiltered chaos.
                        </p>
                        <div className="pointer-events-auto mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                            <SliderButton
                                text="Slide to Register"
                                onComplete={() => {
                                    multiverseAudio.playThwip();
                                    window.open("https://dropouthacks.devfolio.co/", "_blank");
                                }}
                            />
                            <a
                                href="https://discord.gg/hmU2TssPf9"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => multiverseAudio.playClick()}
                                className="group relative"
                            >
                                <span className="btn" style={{ "--btn-bg": "var(--color-paper)", "--btn-hover-bg": "var(--color-secondary)" } as React.CSSProperties}>
                                    Discord <Terminal className="h-5 w-5" strokeWidth={2.5} />
                                </span>
                                <span className="pointer-events-none absolute -bottom-4 -left-3 -rotate-12 bg-accent px-2 font-sfx text-lg text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                    ZIP!
                                </span>
                            </a>
                        </div>
                    </div>

                    <div className="lg:mb-12">
                        <DateRevealCard dimension={dimension} />
                    </div>
                    </div>
                </div>
            </div>

            {/* Scroll room for the dive through the web */}
            <div aria-hidden="true" className="h-[95svh] motion-reduce:hidden md:h-[125svh]" />
        </section>
    );
};
