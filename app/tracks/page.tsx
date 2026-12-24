import React from "react";
import { Brain, Cloud, Code, Globe, Shield, Zap } from "lucide-react";

const tracks = [
    {
        id: 1,
        title: "AI Universe",
        icon: <Brain />,
        description: "Generative AI, LLMs, and Neural Networks. Build the Jarvis of the multiverse.",
        problemStatements: [
            "Build an AI agent that can verify deepfakes in real-time.",
            "Develop a personalized learning assistant that adapts to a student's pace.",
            "Create a generative AI tool for comic book creation."
        ]
    },
    {
        id: 2,
        title: "Web3 Dimension",
        icon: <Shield />,
        description: "Decentralized apps, Smart Contracts, and Crypto. Secure the timeline.",
        problemStatements: [
            "Create a decentralized identity verification system.",
            "Build a transparent, blockchain-based supply chain tracker.",
            "Develop a DAO-managed community fund platform."
        ]
    },
    {
        id: 3,
        title: "Cloud Realm",
        icon: <Cloud />,
        description: "Scalable infrastructure, Serverless, and DevOps. Power the grid.",
        problemStatements: [
            "Build an auto-scaling serverless architecture for a high-traffic e-commerce site.",
            "Create a multi-cloud resource cost optimizer dashboard.",
            "Develop a tool for automated infrastructure-as-code deployment."
        ]
    },
    {
        id: 4,
        title: "FinTechverse",
        icon: <Globe />,
        description: "Next-gen payments, Banking, and Finance. Money makes the multiverse go round.",
        problemStatements: [
            "Develop a micro-investing app for students.",
            "Create a cross-border payment gateway with minimal fees.",
            "Build an AI-powered personal finance advisor."
        ]
    },
    {
        id: 5,
        title: "Open Innovation",
        icon: <Zap />,
        description: "Anything goes. If it's cool, it belongs here. Surprise us.",
        problemStatements: [
            "Solve a local community problem using technology.",
            "Build a unique game with an innovative mechanic.",
            "Create an accessibility tool for individuals with disabilities."
        ]
    },
    {
        id: 6,
        title: "Cyber Security",
        icon: <Code />,
        description: "CTFs, Ethical Hacking, and Defense. Protect the sacred timeline.",
        problemStatements: [
            "Develop an automated phishing detection tool.",
            "Build a secure file-sharing system with end-to-end encryption.",
            "Create a real-time network anomaly detection dashboard."
        ]
    },
];

const TONES = [
    "bg-primary text-[var(--on-primary)]",
    "bg-paper text-ink",
    "bg-secondary text-ink",
    "bg-accent text-ink",
    "bg-primary text-[var(--on-primary)]",
    "bg-paper text-ink",
];

export default function TracksPage() {
    return (
        <main className="min-h-screen overflow-x-clip bg-ink text-paper">
            <header className="mx-auto grid max-w-[1560px] gap-6 px-5 pb-12 pt-32 md:px-10 md:pb-16 md:pt-40 lg:grid-cols-[1fr_24rem] lg:items-end lg:gap-12">
                <h1 className="display text-[clamp(4.6rem,11vw,11rem)] leading-[0.82]">Choose Your Universe</h1>
                <p className="max-w-lg text-lg font-medium leading-snug md:text-xl">
                    Pick a track, review the primary directives (problem statements), and start building to save the multiverse!
                </p>
            </header>
            <ul>
                {tracks.map((track, i) => (
                    <li key={track.id} className={TONES[i % TONES.length]}>
                        <article className="mx-auto grid max-w-[1560px] gap-x-12 gap-y-7 px-5 py-10 md:px-10 md:py-14 lg:grid-cols-[1fr_minmax(0,34rem)] lg:items-center">
                            <div className="flex flex-col gap-5 md:flex-row md:gap-10">
                                <div className="flex shrink-0 items-center justify-between md:w-24 md:flex-col md:items-start md:justify-start md:gap-5 [&_svg]:h-14 [&_svg]:w-14 md:[&_svg]:h-20 md:[&_svg]:w-20">
                                    {track.icon}
                                    <span className="font-display text-4xl font-black leading-none">#{track.id}</span>
                                </div>
                                <div>
                                    <h2 className="display text-[clamp(3.6rem,6.4vw,6.5rem)]">{track.title}</h2>
                                    <p className="mt-4 max-w-md text-lg font-semibold leading-snug">{track.description}</p>
                                </div>
                            </div>
                            <div className="bg-ink p-6 text-paper md:p-7">
                                <h3 className="font-display text-2xl font-black uppercase leading-none">Problem Statements</h3>
                                <div className="relative mt-4">
                                    <ul aria-hidden="true" className="pointer-events-none select-none space-y-2 blur-[6px]">
                                        {track.problemStatements.map((statement) => (
                                            <li key={statement} className="flex gap-2 font-medium"><span>►</span><span>{statement}</span></li>
                                        ))}
                                    </ul>
                                    <span className="absolute inset-0 flex items-center justify-center">
                                        <span className="cut-tag -rotate-3 bg-accent px-6 py-3 font-display text-3xl font-black leading-none text-ink">🔒 CLASSIFIED</span>
                                    </span>
                                </div>
                            </div>
                        </article>
                    </li>
                ))}
            </ul>
            <div className="mx-auto max-w-[1560px] px-5 py-16 md:px-10">
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/" className="btn">← RETURN TO BASE</a>
            </div>
        </main>
    );
}
