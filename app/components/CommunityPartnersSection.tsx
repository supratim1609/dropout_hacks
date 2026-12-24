import React from "react";
import { HalftoneEdge } from "./ui/HalftoneEdge";
import { PartnerOrbit, type Partner } from "./PartnerOrbit";

/** None confirmed yet. Until there are some, blank panels circle the headline. */
const partners: Partner[] = [];

export const CommunityPartnersSection = () => {
    return (
        <section className="relative z-10 overflow-hidden bg-primary text-[var(--on-primary)]">
            <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-4 px-5 pt-10 md:px-10">
                <p className="cut-tag inline-block bg-ink py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">OUR ALLIANCE</p>
                <p className="text-base font-semibold">Multidimensional connection stable</p>
            </div>
            <PartnerOrbit partners={partners}>
                <h2 className="display text-center text-[clamp(5.4rem,min(15.5vw,30svh),17rem)] leading-[0.82]">COMMUNITY <br />PARTNERS</h2>
            </PartnerOrbit>
            <HalftoneEdge color="var(--color-paper)" className="relative -mb-px" />
        </section>
    );
};
