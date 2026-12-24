"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Github, Linkedin, Instagram } from "lucide-react";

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

export const TeamMemberCard = ({ name, role, image, socials, index = 0 }: TeamMemberProps) => {
    const [photoFailed, setPhotoFailed] = useState(false);
    const cut = ["cut-a", "cut-b", "cut-c"][index % 3];
    const tone = ["bg-accent", "bg-secondary", "bg-paper"][index % 3];

    return (
        <div className={`group flex h-full flex-col ${cut} ${tone} text-ink`}>
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-primary text-[var(--on-primary)]">
                <div className="dots dots-fade-bl absolute inset-0 opacity-30" />
                {image && !photoFailed ? (
                    <Image
                        src={image}
                        alt={name}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        onError={() => setPhotoFailed(true)}
                        className="object-cover object-center transition-transform duration-500 ease-drop group-hover:scale-105"
                    />
                ) : (
                    <span aria-hidden="true" className="display absolute inset-0 flex items-center justify-center text-[9rem] md:text-[14rem]">{name.charAt(0)}</span>
                )}
            </div>

            <div className="flex flex-grow flex-col px-4 pb-6 pt-4 md:px-6">
                <h3 className="display text-4xl md:text-5xl">{name}</h3>
                <p className="mt-2 font-semibold">{role}</p>

                {/* Socials */}
                <div className="mt-auto flex items-center gap-1 pt-4">
                    {socials?.github && (
                        <a href={socials.github} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s GitHub profile`} className="-ml-2 p-2 transition-colors hover:bg-ink hover:text-paper">
                            <Github className="w-5 h-5" />
                        </a>
                    )}
                    {socials?.linkedin && (
                        <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s LinkedIn profile`} className="-ml-2 p-2 transition-colors hover:bg-ink hover:text-paper">
                            <Linkedin className="w-5 h-5" />
                        </a>
                    )}
                    {socials?.twitter && (
                        <a href={socials.twitter} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Twitter profile`} className="-ml-2 p-2 transition-colors hover:bg-ink hover:text-paper">
                            {/* X Logo */}
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                        </a>
                    )}
                    {socials?.instagram && (
                        <a href={socials.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${name}'s Instagram profile`} className="-ml-2 p-2 transition-colors hover:bg-ink hover:text-paper">
                            <Instagram className="w-5 h-5" />
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
};
