import React from "react";
import type { MultiverseDimension } from "@/app/context/MultiverseContext";

/** The date, set straight into the hero in the headline's lettering. */
export const DateRevealCard = ({ dimension }: { dimension: MultiverseDimension }) => (
    <div>
        <div className="flex items-end gap-4 md:gap-5">
            <h3 className="display misprint text-[clamp(6.5rem,min(10vw,16svh),10rem)] !leading-[0.74] text-paper">TBD</h3>
            <div className="font-display text-2xl font-black leading-none md:text-3xl">
                <p className="text-secondary">OFFICIAL INTEL</p>
                <h2 className="mt-1 text-paper">TARGET TIMELINE LOCKED</h2>
                <p className="mt-1 text-4xl text-accent md:text-5xl">Date Postponed</p>
            </div>
        </div>
        <p className="mt-6 max-w-md leading-snug text-paper/90">
            &quot;{dimension.quote}&quot; — <span className="font-bold text-paper">{dimension.hero}</span> ({dimension.name})
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-paper/80">
            <span>SEC // DH-2026-CORE</span>
            <span>STATUS: ONLINE</span>
            <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#3ddc84]" />
                ACCESS_GRANTED
            </span>
        </p>
    </div>
);
