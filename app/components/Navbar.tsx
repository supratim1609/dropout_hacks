"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import clsx from "clsx";
import { useMultiverse } from "@/app/context/MultiverseContext";
import { Logo } from "./ui/Logo";
import { WebArt } from "./ui/WebArt";

const navLinks = [
    { name: "Home", href: "/", sfx: "BAM!" },
    { name: "Roadmap", href: "/#roadmap", sfx: "ZIP!" },
    { name: "Judge & Mentor", href: "/judge&mentor", sfx: "POW!" },
    { name: "Tracks", href: "/tracks", sfx: "SNAP!" },
    { name: "Prizes", href: "/prizes", sfx: "BOOM!" },
    { name: "Team", href: "/team", sfx: "WOW!" },
    { name: "FAQ", href: "/#faq", sfx: "ZAP!" },
];

export const Navbar = () => {
    const { dimension, setDimension, allDimensions } = useMultiverse();
    const pathname = decodeURIComponent(usePathname() ?? "/");
    const [isOpen, setIsOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [isSolid, setIsSolid] = useState(false);
    const lastY = useRef(0);

    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            setIsSolid(y > 40);
            if (Math.abs(y - lastY.current) > 4) setIsVisible(y < lastY.current || y < 50);
            lastY.current = y;
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKey);
        };
    }, [isOpen]);

    return (
        <>
            <nav
                aria-label="Main"
                className={clsx(
                    "fixed inset-x-0 top-0 z-[9000] text-paper transition-[transform,background-color] duration-300 focus-within:translate-y-0",
                    isVisible ? "translate-y-0" : "-translate-y-full",
                    isSolid ? "bg-ink" : "bg-transparent"
                )}
            >
                {!isSolid && pathname === "/" && <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink to-transparent opacity-80" />}
                <div className={clsx("relative mx-auto flex h-[76px] max-w-[1560px] items-center justify-between px-5 md:px-10", !isSolid && pathname !== "/" && "bg-ink")} style={!isSolid && pathname !== "/" ? { maxWidth: "none" } : undefined}>
                    <Link href="/" className="relative z-10 shrink-0">
                        <Logo width={136} priority />
                    </Link>

                    <ul className="hidden items-stretch lg:flex">
                        {navLinks.map((link, i) => {
                            const active = !link.href.includes("#") && pathname === link.href;
                            return (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        aria-current={active ? "page" : undefined}
                                        className="group relative block px-3 py-3 font-display text-[1.4rem] font-extrabold uppercase leading-none xl:px-4 xl:text-2xl"
                                    >
                                        <span className={clsx("relative z-10 transition-colors", active ? "text-accent" : "group-hover:text-ink")}>{link.name}</span>
                                        {!active && <span className="cut-tag absolute inset-x-1 inset-y-1.5 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-drop group-hover:scale-x-100" />}
                                        <span
                                            aria-hidden="true"
                                            className={clsx(
                                                "pointer-events-none absolute -bottom-3 left-1/2 z-20 -translate-x-1/2 bg-primary px-1.5 font-sfx text-base text-[var(--on-primary)] opacity-0 transition-opacity delay-75 group-hover:opacity-100",
                                                i % 2 ? "rotate-6" : "-rotate-6"
                                            )}
                                        >
                                            {link.sfx}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <p className="hidden w-[136px] items-center justify-end gap-2 text-sm font-bold lg:flex">
                        <span aria-hidden="true">{dimension.emoji}</span>
                        <span>{dimension.name}</span>
                    </p>

                    <button
                        onClick={() => setIsOpen(true)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={isOpen}
                        className="cut-tag bg-accent p-3 text-ink lg:hidden"
                    >
                        <Menu className="h-7 w-7" strokeWidth={2.75} />
                    </button>
                </div>
            </nav>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        initial={{ y: "-100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "-100%" }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-[9100] flex flex-col overflow-y-auto bg-ink px-5 pb-8 pt-5 text-paper md:px-10"
                    >
                        <WebArt className="absolute -right-64 -top-64 w-[720px] text-primary" />
                        <button onClick={() => setIsOpen(false)} aria-label="Close menu" className="cut-tag relative self-end bg-paper p-3 text-ink">
                            <X className="h-7 w-7" strokeWidth={2.75} />
                        </button>

                        <ul className="relative my-auto py-6">
                            {navLinks.map((link, i) => (
                                <motion.li key={link.name} initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12 + i * 0.04 }}>
                                    <Link href={link.href} onClick={() => setIsOpen(false)} className="display block py-1.5 text-[clamp(2.75rem,8.4svh,4.5rem)] active:text-accent">
                                        {link.name}
                                    </Link>
                                </motion.li>
                            ))}
                        </ul>

                        <div className="relative">
                            <p className="mb-2 text-sm font-semibold text-paper/70">TUNER // JUMP REALITY:</p>
                            <div className="grid grid-cols-2 gap-2">
                                {allDimensions.map((dim) => {
                                    const isActive = dim.id === dimension.id;
                                    return (
                                        <button
                                            key={dim.id}
                                            aria-pressed={isActive}
                                            onClick={() => {
                                                setDimension(dim.id);
                                                setIsOpen(false);
                                            }}
                                            className={clsx("flex items-center gap-2 p-3 text-left text-sm font-bold", isActive ? "text-ink" : "bg-paper/10")}
                                            style={isActive ? { backgroundColor: dim.colors.accent } : undefined}
                                        >
                                            <span>{dim.emoji}</span>
                                            <span>{dim.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <a
                                href="https://dropouthacks.devfolio.co/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 flex h-14 items-center justify-center gap-2.5 bg-[#3770ff] text-lg font-bold text-white"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/sponsors/Devfolio_Icon.svg" alt="Devfolio" className="h-5 w-auto" />
                                Apply with Devfolio
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
