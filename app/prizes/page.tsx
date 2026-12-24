import React from "react";
import { Award, Coins, Crown, Gift, ShieldCheck, Target, Trophy, Zap } from "lucide-react";

const trackBounties = [
    { track: "Web3 Dimension", amount: "₹15,000", icon: <ShieldCheck /> },
    { track: "Cloud Realm", amount: "₹12,000", icon: <Target /> },
    { track: "AI Universe", amount: "₹20,000", icon: <Zap /> },
    { track: "Open Innovation", amount: "Swag Kits", icon: <Coins /> },
];

const Classified = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <span className="relative inline-block">
        <span aria-hidden="true" className={`display block select-none blur-md ${className}`}>{children}</span>
        <span className="absolute inset-0 flex items-center justify-center">
            <span className="cut-tag -rotate-3 whitespace-nowrap bg-ink px-4 py-2 font-display text-xl font-black leading-none text-paper md:text-2xl">🔒 CLASSIFIED</span>
        </span>
    </span>
);

export default function PrizesPage() {
    return (
        <main className="min-h-screen overflow-x-clip bg-ink text-paper">
            <div className="relative overflow-hidden bg-primary text-[var(--on-primary)]">
                <div aria-hidden="true" className="dots dots-fade-tr absolute inset-0 text-ink opacity-20" />
                <header className="relative mx-auto max-w-[1320px] px-5 pt-32 text-center md:px-10 md:pt-36">
                    <h1 className="display text-[clamp(6.5rem,20vw,17rem)] leading-[0.8]">THE LOOT</h1>
                    <p className="cut-tag relative mt-6 inline-block bg-ink py-2.5 pl-4 pr-6 font-display text-2xl font-black leading-none text-paper">
                        <span aria-hidden="true" className="select-none blur-sm">₹1,00,000+ IN PRIZES</span>
                        <span className="absolute inset-0 flex items-center justify-center">🔒 CLASSIFIED</span>
                    </p>
                    <p className="mx-auto mt-5 max-w-md text-balance text-lg font-semibold leading-snug md:text-xl">Hack your way to glory and take home the bounty!</p>
                    <p className="mt-1 font-semibold">A surprise awaits...</p>
                </header>

                <section className="relative mx-auto max-w-[1320px] px-5 pt-16 md:px-10 md:pt-20">
                    <h2 className="display text-center text-5xl md:text-7xl">MAIN BOUNTIES</h2>
                    {/* The blocks stand on the dark floor below. On phones they stack in rank order */}
                    <div className="mt-8 grid items-end text-ink md:mt-4 md:grid-cols-[1fr_1.3fr_1fr]">
                        <div className="relative flex flex-col overflow-hidden bg-accent p-6 md:order-2 md:min-h-[34rem] md:p-9">
                            <div aria-hidden="true" className="dots dots-fade-tr absolute inset-0 opacity-20" />
                            <div className="relative flex items-start justify-between"><span className="display text-8xl md:text-[10rem]">#1</span><Trophy className="h-20 w-20 md:h-32 md:w-32" strokeWidth={1.75} /></div>
                            <p className="relative mb-4 mt-auto flex items-center gap-3 pt-8 font-display text-4xl font-black leading-none md:text-5xl"><Crown className="h-9 w-9" /> GRAND CHAMPION</p>
                            <span className="relative"><Classified className="text-7xl md:text-9xl">₹50,000</Classified></span>
                            <p className="relative mt-5 text-lg font-bold">Plus exclusive merch &amp; bragging rights</p>
                        </div>
                        <div className="flex flex-col bg-secondary p-6 md:order-1 md:min-h-[25rem] md:p-8">
                            <div className="flex items-start justify-between"><span className="display text-7xl md:text-8xl">#2</span><Award className="h-16 w-16" /></div>
                            <h3 className="mb-4 mt-auto pt-6 font-display text-4xl font-black uppercase leading-none">1st Runner Up</h3>
                            <span><Classified className="text-6xl md:text-7xl">₹30,000</Classified></span>
                        </div>
                        <div className="flex flex-col bg-paper p-6 md:order-3 md:min-h-[20rem] md:p-8">
                            <div className="flex items-start justify-between"><span className="display text-7xl md:text-8xl">#3</span><Gift className="h-16 w-16" /></div>
                            <h3 className="mb-4 mt-auto pt-6 font-display text-4xl font-black uppercase leading-none">2nd Runner Up</h3>
                            <span><Classified className="text-6xl md:text-7xl">₹20,000</Classified></span>
                        </div>
                    </div>
                </section>
            </div>

            <section className="mx-auto max-w-[1320px] px-5 pb-28 pt-20 md:px-10 md:pt-28">
                <h2 className="display text-5xl md:text-7xl">TRACK BOUNTIES</h2>
                <ul className="mt-10 grid gap-5 text-ink md:grid-cols-2">
                    {trackBounties.map((bounty) => (
                        <li key={bounty.track} className="ticket flex bg-paper">
                            <span className="flex w-24 shrink-0 items-center justify-center bg-accent md:w-32 [&_svg]:h-11 [&_svg]:w-11 md:[&_svg]:h-14 md:[&_svg]:w-14">{bounty.icon}</span>
                            <div className="px-6 py-7 md:px-8">
                                <h3 className="display text-4xl md:text-5xl">{bounty.track}</h3>
                                <span className="mt-3 block"><Classified className="min-w-44 text-5xl">{bounty.amount}</Classified></span>
                            </div>
                        </li>
                    ))}
                </ul>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/" className="btn mt-16">← RETURN TO BASE</a>
            </section>
        </main>
    );
}
