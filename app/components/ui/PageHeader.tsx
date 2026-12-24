import React from "react";
import { HalftoneEdge } from "./HalftoneEdge";
import { WebArt } from "./WebArt";

interface PageHeaderProps {
    title: React.ReactNode;
    children?: React.ReactNode;
    /** Something that sits above the title, such as a tag */
    lead?: React.ReactNode;
    /** Ink behind the header and the ink of the content below it */
    tone?: "accent" | "primary" | "secondary";
    next?: string;
}

const TONES = {
    accent: "bg-accent text-ink",
    primary: "bg-primary text-[var(--on-primary)]",
    secondary: "bg-secondary text-ink",
};

export const PageHeader = ({ title, lead, children, tone = "accent", next = "var(--color-ink)" }: PageHeaderProps) => (
    <header className={`relative overflow-hidden ${TONES[tone]}`}>
        <div className="dots dots-fade-bl absolute inset-0 opacity-15" />
        <WebArt className="absolute -right-[380px] -top-[440px] w-[760px] md:-right-[430px] md:-top-[420px] md:w-[1050px]" strokeWidth={3} />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-32 md:px-10 md:pb-16 md:pt-44">
            {lead}
            <h1 className="display display-section max-w-[11ch]">{title}</h1>
            {children && <div className="mt-6 max-w-2xl text-lg font-medium leading-relaxed md:text-xl">{children}</div>}
        </div>
        <HalftoneEdge color={next} className="relative -mb-px" />
    </header>
);
