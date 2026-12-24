import React from "react";
import { HalftoneEdge } from "./ui/HalftoneEdge";
import { PartnerOrbit, type Partner } from "./PartnerOrbit";

const partners: Partner[] = [
    { name: "GDG On Campus TMSL", logo: "/partners/web/gdg-tmsl.webp", bg: "#ffffff" },
    { name: "NooBuild", logo: "/partners/web/noobuild.webp", bg: "#010101" },
    { name: "React Kolkata", logo: "/partners/web/react-kolkata.webp", bg: "#011736" },
    { name: "Samarth", logo: "/partners/web/samarth.webp", bg: "#ffffff" },
    { name: "Bit-2-Byte", logo: "/partners/web/bit-2-byte.webp", bg: "#030312" },
    { name: "DevDotCom", logo: "/partners/web/devdotcom.webp", bg: "#ffc500" },
    { name: "GDG On Campus AOT", logo: "/partners/web/gdg-aot.webp", bg: "#eaeaea" },
    { name: "Last Minute Engineering", logo: "/partners/web/last-minute-engineering.webp", bg: "#ffffff" },
    { name: "Shadow Script", logo: "/partners/web/shadow-script.webp", bg: "#05060f" },
    { name: "Magistics", logo: "/partners/web/magistics.webp", bg: "#ffffff" },
    { name: "TAL", logo: "/partners/web/tal.webp", bg: "#000000" },
    { name: "RCCIIT ACM", logo: "/partners/web/acm-rccit.webp", bg: "#ffffff" },
    { name: "Partner Pratik", logo: "/partners/web/partner-pratik.webp", bg: "#ffffff" },
    { name: "Samarth Metal", logo: "/partners/web/samarth-metal.webp", bg: "#040107" },
    { name: "Partner Prattyan", logo: "/partners/web/partner-prattyan.webp", bg: "#ffffff" },
    { name: "Partner Deb", logo: "/partners/web/partner-deb.webp", bg: "#fefdf9" },
];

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
