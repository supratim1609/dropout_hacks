"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Github, Linkedin, Instagram } from "lucide-react";
import { FACES } from "../data/faces";
import { HeroMask } from "./HeroMask";

interface TeamMemberProps {
    name: string;
    role: string;
    image: string;
    socials?: {
        github?: string;
        linkedin?: string;
        twitter?: string;
        instagram?: string;
    };
    index?: number;
}

const SocialLinks = ({ name, socials }: Pick<TeamMemberProps, "name" | "socials">) => {
    const icon = "h-5 w-5";
    const link = "p-2 transition-colors hover:bg-ink hover:text-paper";
    return (
        <div className="-ml-2 flex items-center">
            {socials?.github && (
                <a href={socials.github} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s GitHub profile`} className={link}>
                    <Github className={icon} />
                </a>
            )}
            {socials?.linkedin && (
                <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s LinkedIn profile`} className={link}>
                    <Linkedin className={icon} />
                </a>
            )}
            {socials?.twitter && (
                <a href={socials.twitter} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Twitter profile`} className={link}>
                    {/* X Logo */}
                    <svg className={icon} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                </a>
            )}
            {socials?.instagram && (
                <a href={socials.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Instagram profile`} className={link}>
                    <Instagram className={icon} />
                </a>
            )}
        </div>
    );
};

const TONES = [
    { plate: "bg-accent text-ink", tint: "var(--color-primary)" },
    { plate: "bg-secondary text-ink", tint: "var(--color-accent)" },
    { plate: "bg-paper text-ink", tint: "var(--color-secondary)" },
    { plate: "bg-primary text-[var(--on-primary)]", tint: "var(--color-secondary)" },
];

/** Card is 1 wide and 1.25 tall. Returns the photo's box in those units, built around the head. */
const CARD = 1.25;
const crop = (face: (typeof FACES)[string]) => {
    const cover = Math.max(1, CARD / face.ratio);
    const width = Math.max(cover, Math.min(3.4, 0.46 / face.size));
    const height = width * face.ratio;
    const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
    return { width, height, left: clamp(0.5 - face.x * width, 1 - width), top: clamp(0.58 - face.y * height, CARD - height) };
};

export const TeamMemberCard = ({ name, role, image, socials, index = 0 }: TeamMemberProps) => {
    const [photoFailed, setPhotoFailed] = useState(false);
    /** Everyone arrives masked and shows their face once on screen. After that a tap puts it back on. */
    const [masked, setMasked] = useState(true);
    const art = useRef<HTMLButtonElement>(null);
    const face = FACES[image];
    const tone = TONES[(index + Math.floor(index / 4)) % TONES.length];

    useEffect(() => {
        const el = art.current;
        if (!el) return;
        let timer: ReturnType<typeof setTimeout>;
        const seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            seen.disconnect();
            timer = setTimeout(() => setMasked(false), 650 + (index % 4) * 130);
        }, { threshold: 0.45 });
        seen.observe(el);
        return () => {
            clearTimeout(timer);
            seen.disconnect();
        };
    }, [index]);

    // The mask turns to look at the pointer
    const look = (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--look-x", String(((e.clientX - box.left) / box.width - 0.5) * 2));
        e.currentTarget.style.setProperty("--look-y", String(((e.clientY - box.top) / box.height - 0.5) * 2));
    };

    const box = face && crop(face);
    const head = face && box && { x: box.left + face.x * box.width, y: box.top + face.y * box.height, size: face.size * box.width };
    const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

    return (
        <article className={`hero-card flex h-full flex-col ${tone.plate}`}>
            <button
                ref={art}
                type="button"
                data-masked={masked || undefined}
                aria-pressed={masked}
                aria-label={`${name}: mask`}
                onPointerMove={look}
                onClick={(e) => {
                    // A mouse already gets this from hovering
                    if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") setMasked(!masked);
                }}
                className="hero-art relative block aspect-[4/5] w-full overflow-hidden bg-ink"
                style={{ "--tint": tone.tint, ...(head && { "--hx": pct(head.x), "--hy": pct(head.y / CARD) }) } as React.CSSProperties}
            >
                {image && !photoFailed ? (
                    <span className="hero-photo absolute block" style={box ? { width: pct(box.width), height: pct(box.height / CARD), left: pct(box.left), top: pct(box.top / CARD) } : { inset: 0 }}>
                        <Image
                            src={image}
                            alt={name}
                            fill
                            sizes={`(max-width: 1024px) ${Math.round(50 * (box?.width ?? 1))}vw, ${Math.round(25 * (box?.width ?? 1))}vw`}
                            onError={() => setPhotoFailed(true)}
                            className="object-cover"
                        />
                    </span>
                ) : (
                    <span aria-hidden="true" className="display absolute inset-0 flex items-center justify-center text-[9rem] text-paper md:text-[14rem]">{name.charAt(0)}</span>
                )}
                <span aria-hidden="true" className="hero-tint absolute inset-0" />
                <span aria-hidden="true" className="hero-rays absolute inset-0" />
                {head && !photoFailed && (
                    <span
                        aria-hidden="true"
                        className="hero-mask absolute block"
                        // The drawing is 120 units wide for a 100 unit head, and its centre is 110 of 190 down
                        style={{ width: pct(head.size * 1.27), left: pct(head.x), top: pct(head.y / CARD), transform: `translate(-50%, -57.9%) rotate(${face.tilt ?? 0}deg)` }}
                    >
                        <HeroMask index={index} turn={face.turn} />
                    </span>
                )}
            </button>

            <div className="flex flex-grow flex-col px-4 pb-4 pt-4 md:px-6 md:pb-5">
                <h3 className="display text-3xl sm:text-4xl xl:text-5xl">{name}</h3>
                <p className="mt-2 font-semibold">{role}</p>

                {/* Socials */}
                <div className="mt-auto pt-3"><SocialLinks name={name} socials={socials} /></div>
            </div>
        </article>
    );
};
