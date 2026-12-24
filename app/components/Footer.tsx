"use client";

import React from "react";
import { DanglingSpidey } from "./DanglingSpidey";
import { FooterWeb } from "./FooterWeb";
import { Instagram, Twitter, Linkedin, Mail, ArrowUpRight } from "lucide-react";
import { Logo } from "./ui/Logo";

const DiscordIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
    </svg>
);


const links = [
    { name: "Brand Kit", href: "#" },
    { name: "Code of Conduct", href: "/rules" },
    { name: "Privacy Policy", href: "/privacy" },
];

const socials = [
    { name: "Discord", href: "https://discord.gg/hmU2TssPf9", icon: <DiscordIcon /> },
    { name: "Instagram", href: "https://instagram.com/dropouthacks", icon: <Instagram /> },
    { name: "LinkedIn", href: "https://linkedin.com", icon: <Linkedin /> },
    { name: "Email", href: "mailto:hello@dropouthacks.com", icon: <Mail /> },
    { name: "X", href: "https://x.com/dropouthacks", icon: <Twitter /> },
];

export const Footer = () => {
    return (
        <footer className="relative overflow-hidden bg-primary text-[var(--on-primary)]">
            <div className="relative flex min-h-[92svh] flex-col items-center justify-center overflow-hidden px-5 py-24 text-center">
                <div className="dots dots-fade-bl absolute inset-0 text-ink opacity-25" />
                <FooterWeb className="text-ink" />
                <DanglingSpidey className="pointer-events-none absolute right-[7%] top-0 z-10 hidden lg:block" width={130} height={182} />

                <p className="cut-tag relative bg-ink py-2 pl-4 pr-6 font-display text-2xl font-black uppercase leading-none text-paper md:text-3xl">Enter the Multiverse</p>
                <a href="https://dropouthacks.devfolio.co/" target="_blank" rel="noopener noreferrer" className="group relative mt-6 block">
                    <span
                        className="display misprint block text-[clamp(5.6rem,25vw,27rem)] text-paper transition-transform duration-500 ease-drop group-hover:scale-[1.03]"
                        style={{ "--misprint-a": "var(--color-ink)", "--misprint-b": "var(--color-ink)" } as React.CSSProperties}
                    >
                        Register.
                    </span>
                    <span className="btn mt-8 !text-2xl group-hover:bg-paper md:!text-3xl">
                        Secure your spot in the timeline. <ArrowUpRight strokeWidth={3} className="shrink-0" />
                    </span>
                </a>
            </div>

            <div className="relative bg-ink text-paper">
                <div className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-10">
                    <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                        <Logo width={190} />
                        <ul className="flex flex-col gap-x-10 gap-y-4 md:flex-row">
                            {links.map((link) => (
                                <li key={link.name}>
                                    <a href={link.href} className="font-display text-3xl font-black uppercase leading-none transition-colors hover:text-accent">{link.name}</a>
                                </li>
                            ))}
                        </ul>
                        <ul className="flex gap-2">
                            {socials.map((social) => (
                                <li key={social.name}>
                                    <a href={social.href} aria-label={social.name} className="flex h-12 w-12 items-center justify-center bg-paper/10 transition-colors hover:bg-accent hover:text-ink">
                                        {social.icon}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="mt-10 flex flex-col gap-3 border-t-2 border-paper/25 pt-6 text-sm font-medium text-paper/80 md:flex-row md:gap-8">
                        <p>© {new Date().getFullYear()} Dropout Hacks.</p>
                        <p>All rights reserved across the multiverse.</p>
                        <p>Built with 🕸️ and ❤️ in Kolkata.</p>
                        <p>V1.0 LIVE</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};
