import React from "react";
import { Brain, Cloud, Code, Globe, Shield, Zap } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { Tilt } from "../components/ui/Tilt";

const tracks = [
    {
        id: 1,
        title: "AI Universe",
        icon: <Brain />,
        description: "Generative AI, LLMs, and Neural Networks. Build the Jarvis of the multiverse.",
        tone: "bg-primary text-[var(--on-primary)]",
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
        tone: "bg-paper text-ink",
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
        tone: "bg-secondary text-ink",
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
        tone: "bg-accent text-ink",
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
        tone: "bg-primary text-[var(--on-primary)]",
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
        tone: "bg-paper text-ink",
        problemStatements: [
            "Develop an automated phishing detection tool.",
            "Build a secure file-sharing system with end-to-end encryption.",
            "Create a real-time network anomaly detection dashboard."
        ]
    },
];

const CUTS = ["cut-a", "cut-b", "cut-c"];

export default function TracksPage() {
    return (
        <main className="min-h-screen bg-ink text-paper">
            <PageHeader title="Choose Your Universe">
                Pick a track, review the primary directives (problem statements), and start building to save the multiverse!
            </PageHeader>
            <div className="mx-auto max-w-7xl px-5 pb-28 pt-10 md:px-10 md:pt-16">
                <ul className="grid gap-5 md:grid-cols-2">
                    {tracks.map((track, i) => (
                        <li key={track.id}>
                            <Tilt className="h-full" max={5}>
                                <article className={`${track.tone} ${CUTS[i % 3]} relative flex h-full flex-col overflow-hidden px-7 pb-10 pt-8 md:px-10`}>
                                    <div className="dots dots-fade-tr absolute inset-0 opacity-20" />
                                    <div className="relative flex items-start justify-between">
                                        <span className="[&_svg]:h-14 [&_svg]:w-14">{track.icon}</span>
                                        <span className="font-display text-4xl font-black leading-none">#{track.id}</span>
                                    </div>
                                    <h2 className="display relative mt-8 text-6xl md:text-7xl">{track.title}</h2>
                                    <p className="relative mt-4 text-lg font-medium leading-snug">{track.description}</p>
                                    <div className="relative mt-8 flex-1 bg-ink p-5 text-paper">
                                        <h3 className="font-display text-2xl font-black uppercase leading-none">Problem Statements</h3>
                                        <div className="relative mt-4">
                                            <ul aria-hidden="true" className="pointer-events-none select-none space-y-3 blur-[6px]">
                                                {track.problemStatements.map((statement) => (
                                                    <li key={statement} className="flex gap-2 font-medium">
                                                        <span>►</span>
                                                        <span>{statement}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <span className="absolute inset-0 flex items-center justify-center">
                                                <span className="cut-tag -rotate-3 bg-accent px-6 py-3 font-display text-3xl font-black leading-none text-ink">🔒 CLASSIFIED</span>
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            </Tilt>
                        </li>
                    ))}
                </ul>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/" className="btn mt-14">← RETURN TO BASE</a>
            </div>
        </main>
    );
}
