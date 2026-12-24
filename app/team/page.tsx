import React from "react";
import { HalftoneEdge } from "../components/ui/HalftoneEdge";
import { Footer } from "../components/Footer";
import { TeamGrid } from "../components/TeamGrid";
import { getTeamData } from "../lib/googleSheets";
import { PageHeader } from "../components/ui/PageHeader";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Meet The Team - The Architects",
    description: "Meet the brilliant minds behind Dropout Hacks - Kolkata's premier Spider-Verse themed hackathon. Our dedicated team of organizers, mentors, and tech enthusiasts working to create an unforgettable experience.",
    keywords: [
        "dropout hacks team",
        "hackathon organizers kolkata",
        "dropout hacks organizers",
        "tech event team",
        "hackathon mentors",
        "kolkata tech community"
    ],
    openGraph: {
        title: "Meet The Team - The Architects | Dropout Hacks",
        description: "Meet the brilliant minds behind Dropout Hacks - Kolkata's premier Spider-Verse themed hackathon.",
        url: "https://dropouthacks.tech/team",
        images: [
            {
                url: "/opengraph-image.png",
                width: 1200,
                height: 630,
                alt: "Dropout Hacks Team",
            },
        ],
    },
    alternates: {
        canonical: "https://dropouthacks.tech/team",
    },
};

// Force dynamic rendering if we want real-time updates without building
// export const dynamic = 'force-dynamic'; 

export default async function TeamPage() {
    const teamMembers = await getTeamData();

    return (
        <main className="min-h-screen bg-ink text-paper">
            <PageHeader
                tone="primary"
                lead={<p className="cut-tag mb-5 inline-block bg-accent py-2 pl-4 pr-6 font-display text-2xl font-black leading-none text-ink">MEET THE SQUAD</p>}
                title="The Architects"
                next="var(--color-ink)"
            />
            <div className="px-1.5 pb-10 pt-6 md:pb-16 md:pt-10">
                <TeamGrid members={teamMembers} />
            </div>
            <HalftoneEdge color="var(--color-primary)" className="-mb-px" />
            <Footer />
        </main>
    );
}
