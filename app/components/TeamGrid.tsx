import React from "react";
import { TeamMemberCard } from "./TeamMemberCard";
import { TeamMember } from "../lib/googleSheets";

export const TeamGrid = ({ members }: { members: TeamMember[] }) => {
    return (
        <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {members.map((member, idx) => (
                <li key={member.name + idx}>
                    <TeamMemberCard {...member} index={idx} />
                </li>
            ))}
        </ul>
    );
};
