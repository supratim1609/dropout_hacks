import React from "react";
import { PageHeader } from "../components/ui/PageHeader";

const duties = [
    "Evaluate projects based on innovation, feasibility, and real-world impact using a defined rubric.",
    "Guide teams with domain expertise, technical knowledge, and actionable real-world insights.",
    "Provide clear, constructive feedback and help participants refine their scope and presentations.",
    "Attend judging sessions and be available for mentor check-ins throughout the hackathon.",
    "Encourage creative thinking, help teams overcome blockers, and offer product and technical advice.",
    "Foster a positive, inclusive environment that motivates all participants to give their best."
];

export default function JudgeMentorPage() {
    return (
        <main className="min-h-screen bg-paper text-ink">
            <PageHeader title={<>Judge &amp; Mentor</>} tone="secondary" next="var(--color-paper)">
                The Judge and Mentor is the same person — one individual who both evaluates projects and guides teams throughout the event.
            </PageHeader>
            <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 md:px-10 md:pt-20">
                <h2 className="display text-6xl md:text-8xl">Role &amp; Responsibilities</h2>
                <ul className="mt-10 grid border-t-[3px] border-ink md:grid-cols-2 md:gap-x-14">
                    {duties.map((duty) => (
                        <li key={duty} className="border-b-[3px] border-ink py-6 text-lg font-medium leading-relaxed md:text-xl">{duty}</li>
                    ))}
                </ul>
            </section>
            <section className="px-5 pb-28 md:px-10">
                <div className="cut-b mx-auto max-w-7xl bg-ink px-6 py-14 text-center text-paper md:py-20">
                    <a href="https://luma.com/31ewiuo5" target="_blank" rel="noopener noreferrer" className="btn !h-auto !px-10 !py-5 !text-3xl md:!text-5xl">
                        Apply to be a Judge &amp; Mentor
                    </a>
                    <p className="mt-5 text-lg font-medium">Anyone can apply — we welcome diverse expertise and backgrounds.</p>
                </div>
            </section>
        </main>
    );
}
