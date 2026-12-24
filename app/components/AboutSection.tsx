"use client";

import React, { useRef } from "react";
import { ShatterWall } from "./ShatterWall";
import { TeamMember } from "../lib/googleSheets";

interface AboutSectionProps {
    members?: TeamMember[];
}

/** Scroll shatters the poster into the crew wall; the story then scrolls up and pins beside it. */
export const AboutSection = ({ members = [] }: AboutSectionProps) => {
    const track = useRef<HTMLDivElement>(null);

    return (
        <section className="relative z-10 -mt-px bg-ink text-paper">
            <div ref={track} className="relative h-[330svh] motion-reduce:h-svh lg:h-[430svh] lg:motion-reduce:h-svh">
                <div className="sticky top-0 h-svh overflow-hidden">
                    <ShatterWall members={members} track={track} />
                </div>
            </div>

            {/* Wide screens: an overlay lane that starts late in the track, so the copy arrives with the settled wall */}
            <div className="pointer-events-none relative lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-[290svh] lg:motion-reduce:top-0">
                <div className="mx-auto flex max-w-[1560px] flex-col justify-center px-5 pb-20 pt-10 md:px-10 lg:sticky lg:top-0 lg:h-svh lg:pb-6 lg:pt-20">
                    <div className="pointer-events-auto lg:w-[43%]">
                        <p className="cut-tag mb-5 inline-block bg-accent py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-ink">ORIGIN STORY</p>
                        <h2 className="display misprint text-[clamp(4rem,min(8vw,13svh),8.5rem)]">
                            WHAT IS <br />
                            DROPOUT HACKS?
                        </h2>
                        <p className="mt-[clamp(0.9rem,2.6svh,1.5rem)] max-w-[30ch] font-display text-[clamp(1.75rem,4.2svh,2.4rem)] font-black italic leading-[1.02] text-accent">
                            &quot;With great code comes great responsibility.&quot; - Uncle Ben (probably)
                        </p>
                        <div className="mt-[clamp(0.9rem,2.6svh,1.5rem)] grid max-w-3xl gap-6 text-lg font-medium leading-relaxed text-paper/90 lg:leading-[1.55] md:grid-cols-2 lg:text-base xl:text-[1.05rem]">
                            <p>
                                Dropout Hacks isn&apos;t just another hackathon. It&apos;s a collision of universes.
                                We&apos;re gathering the brightest minds in Kolkata to build solutions that defy the laws of physics (and legacy code).
                            </p>
                            <p>
                                Whether you&apos;re a Web3 wizard, an AI alchemist, or a Hardware hero,
                                this is your portal to glory. No sleep, unlimited coffee, and prizes
                                that are literally out of this world.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
