import React from "react";
import { HalftoneEdge } from "./ui/HalftoneEdge";

const partners = [
    { name: "GDG On Campus TMSL", logo: "/partners/gdg-tmsl.jpg" },
    { name: "NooBuild", logo: "/partners/noobuild.jpg", bg: "black" },
    { name: "React Kolkata", logo: "/partners/react-kolkata.png", bg: "black" },
    { name: "Samarth", logo: "/partners/samarth.png" },
    { name: "Bit-2-Byte", logo: "/partners/bit-2-byte.jpeg" },
    { name: "DevDotCom", logo: "/partners/devdotcom.jpeg", bg: "black" },
    { name: "GDG On Campus AOT", logo: "/partners/gdg-aot.png" },
    { name: "Last Minute Engineering", logo: "/partners/last-minute-engineering.png" },
    { name: "Shadow Script", logo: "/partners/shadow-script.png", bg: "black" },
    { name: "TAL", logo: "/partners/tal.png", bg: "black" },
    { name: "Magistics", logo: "/partners/magistics.jpg" },
    { name: "RCCIIT ACM", logo: "/partners/acm-rccit.png" },
    { name: "Partner Pratik", logo: "/partners/partner-pratik.png" },
    { name: "Partner Prattyan", logo: "/partners/partner-prattyan.jpeg" },
    { name: "Partner Deb", logo: "/partners/partner-deb.jpg" },
    { name: "Samarth Metal", logo: "/partners/samarth-metal.png" },
];

type Partner = (typeof partners)[number];

const MarqueeRow = ({ items, reverse = false, speed }: { items: Partner[]; reverse?: boolean; speed: number }) => {
    // Each half must be wider than the screen, and the two halves must match for a seamless loop
    const half = Array.from({ length: Math.ceil(14 / items.length) }, () => items).flat();
    return (
        <div className="marquee-row hide-scrollbar flex overflow-hidden">
            <ul className={`marquee flex w-max shrink-0 ${reverse ? "marquee-reverse" : ""}`} style={{ "--speed": `${speed}s` } as React.CSSProperties}>
                {[...half, ...half].map((item, i) => (
                    <li
                        key={i}
                        aria-hidden={i >= items.length}
                        className={`${["cut-a", "cut-b", "cut-c"][i % 3]} mr-3 flex h-28 w-40 shrink-0 items-center justify-center p-5 transition-transform duration-300 ease-drop hover:scale-105 md:mr-4 md:h-44 md:w-64 md:p-8 ${item.bg === "black" ? "bg-black" : "bg-white"}`}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.logo} alt={i < items.length ? item.name : ""} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </li>
                ))}
            </ul>
        </div>
    );
};

export const CommunityPartnersSection = () => {
    return (
        <section className="relative overflow-hidden bg-primary text-[var(--on-primary)]">
            <div className="mx-auto max-w-[1560px] px-5 pt-16 md:px-10 md:pt-24">
                <p className="cut-tag mb-5 inline-block bg-ink py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">OUR ALLIANCE</p>
                <h2 className="display display-section">COMMUNITY PARTNERS</h2>
            </div>
            <div className="mt-12 space-y-3 md:space-y-4">
                <MarqueeRow items={partners.slice(0, 9)} speed={62} />
                <MarqueeRow items={partners.slice(9)} speed={74} reverse />
            </div>
            <p className="mx-auto mt-8 max-w-[1560px] px-5 text-base font-semibold md:px-10">Multidimensional connection stable</p>
            <HalftoneEdge color="var(--color-paper)" className="relative -mb-px mt-10" />
        </section>
    );
};
