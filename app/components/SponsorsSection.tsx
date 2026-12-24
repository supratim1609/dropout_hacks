import React from "react";
import { SPONSORS } from "@/app/data/sponsors";
import { HalftoneEdge } from "./ui/HalftoneEdge";
import { InView } from "./ui/InView";

type Point = [number, number];

/**
 * A comic page in percentages. Each row has a slanted top and bottom edge ([left, right] heights)
 * and slanted gutters ([top, bottom] positions).
 */
interface Row { top: Point; bottom: Point; cuts: Point[] }

const DESKTOP: Row[] = [
    { top: [0, 0], bottom: [36, 42], cuts: [[62, 55]] },
    { top: [37.8, 43.8], bottom: [71, 66], cuts: [[31, 36], [68, 64]] },
    { top: [72.8, 67.8], bottom: [100, 100], cuts: [[36, 31], [66, 70]] },
];
const MOBILE: Row[] = [
    { top: [0, 0], bottom: [20, 23], cuts: [] },
    { top: [21, 24], bottom: [43, 41], cuts: [[54, 47]] },
    { top: [44, 42], bottom: [61, 64], cuts: [[47, 54]] },
    { top: [62, 65], bottom: [82, 80], cuts: [[53, 47]] },
    { top: [83, 81], bottom: [100, 100], cuts: [] },
];

const layout = (rows: Row[], gutter: number) =>
    rows.flatMap(({ top, bottom, cuts }) => {
        const edges: Point[] = [[-gutter / 2, -gutter / 2], ...cuts, [100 + gutter / 2, 100 + gutter / 2]];
        const at = ([l, r]: Point, x: number) => l + ((r - l) * x) / 100;
        return edges.slice(1).map((right, i) => {
            const left = edges[i];
            const xs = [left[0] + gutter / 2, right[0] - gutter / 2, right[1] - gutter / 2, left[1] + gutter / 2];
            const pts: Point[] = [[xs[0], at(top, xs[0])], [xs[1], at(top, xs[1])], [xs[2], at(bottom, xs[2])], [xs[3], at(bottom, xs[3])]];
            const x = Math.min(...xs), w = Math.max(...xs) - x;
            const ys = pts.map((p) => p[1]);
            const y = Math.min(...ys), h = Math.max(...ys) - y;
            return { x, y, w, h, clip: `polygon(${pts.map((p) => `${(((p[0] - x) / w) * 100).toFixed(2)}% ${(((p[1] - y) / h) * 100).toFixed(2)}%`).join(",")})` };
        });
    });

const WIDE = layout(DESKTOP, 0.9);
const TALL = layout(MOBILE, 2);
/** Where each panel flies in from: x%, y%, turn */
const FROM = [[-60, -40, -14], [70, -50, 16], [-90, 10, -20], [0, 90, 9], [90, 0, 18], [-70, 70, 15], [10, 110, -12], [80, 80, -18]];

/** Panels still waiting for a sponsor */
const EMPTY = ["bg-accent", "bg-secondary", "bg-paper", "bg-ink text-accent", "bg-secondary"];

export const SponsorsSection = () => {
    return (
        <section className="relative overflow-hidden bg-paper text-ink">
            <div className="mx-auto max-w-[1560px] px-5 pt-14 md:px-10 md:pt-20">
                <h2 className="display text-[clamp(5.2rem,17.2vw,18rem)] md:whitespace-nowrap">OUR SPONSORS</h2>

                <InView className="assemble relative mt-14 md:mt-12">
                    {/* Starburst behind the page */}
                    <div aria-hidden="true" className="burst absolute -inset-[7%] bg-accent" />
                    <div aria-hidden="true" className="burst absolute -inset-[4%] rotate-2 bg-ink" />
                    <p className="sticker cut-tag absolute -top-7 right-2 z-20 bg-accent px-6 py-3 font-display text-2xl font-black leading-none md:-top-10 md:right-8 md:text-5xl">THE ALLIANCE ASSEMBLES!</p>

                    <div className="page-frame relative bg-primary p-1.5 md:p-2.5">
                        <ul className="relative aspect-[10/17] md:aspect-[16/9]">
                            {WIDE.map((d, i) => {
                                const m = TALL[i];
                                const sponsor = SPONSORS[i];
                                return (
                                    <li
                                        key={i}
                                        aria-hidden={!sponsor}
                                        className={`page-panel group ${sponsor ? sponsor.innerBgClass ?? "bg-white" : EMPTY[i % EMPTY.length]}`}
                                        style={{
                                            "--mx": `${m.x}%`, "--my": `${m.y}%`, "--mw": `${m.w}%`, "--mh": `${m.h}%`, "--mc": m.clip,
                                            "--dx": `${d.x}%`, "--dy": `${d.y}%`, "--dw": `${d.w}%`, "--dh": `${d.h}%`, "--dc": d.clip,
                                            "--fx": `${FROM[i][0]}%`, "--fy": `${FROM[i][1]}%`, "--fr": `${FROM[i][2]}deg`, "--late": `${i * 70}ms`,
                                        } as React.CSSProperties}
                                    >
                                        {!sponsor && <span className="display absolute inset-0 flex items-center justify-center text-[clamp(5rem,15vw,15rem)] transition-[scale,rotate] duration-500 ease-drop group-hover:rotate-6 group-hover:scale-125">?</span>}
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        {sponsor && <img
                                            src={sponsor.logo}
                                            alt={`${sponsor.name} Logo`}
                                            loading="lazy"
                                            decoding="async"
                                            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[scale] duration-500 ease-drop group-hover:scale-110 ${sponsor.fill ? `h-full w-full ${sponsor.fill === "cover" ? "object-cover" : "object-contain"}` : i === 0 ? "w-[56%] max-w-[470px]" : "w-[60%]"}`}
                                        />}
                                        <span aria-hidden="true" className="dots dots-fade-bl absolute inset-0 text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-90" />
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </InView>

                <p className="relative mt-16 flex items-center gap-2.5 text-base font-bold md:mt-20">
                    <span className="h-3 w-3 rotate-45 bg-[#12a150]" />
                    Link Status: ONLINE
                </p>
            </div>
            <HalftoneEdge color="var(--color-secondary)" className="relative -mb-px mt-6" />
        </section>
    );
};
