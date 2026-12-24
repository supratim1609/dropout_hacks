import { GoogleSpreadsheet } from "google-spreadsheet";

export interface TeamMember {
    name: string;
    role: string;
    image: string;
    socials: {
        github?: string;
        linkedin?: string;
        twitter?: string;
        instagram?: string;
    };
    gender?: string;
}

function getGoogleDriveDirectLink(url: string | undefined): string {
    if (!url) return "";
    // Matches standard Google Drive File IDs (alphanumeric, -, _, usually 33 chars long)
    // Works for:
    // https://drive.google.com/file/d/FILE_ID/view
    // https://drive.google.com/open?id=FILE_ID
    // https://drive.google.com/uc?id=FILE_ID
    const idRegex = /[-\w]{25,}/;
    const match = url.match(idRegex);
    return match ? `https://drive.google.com/uc?export=view&id=${match[0]}` : url;
}

// Fallback data in case the sheet fails or isn't configured
const FALLBACK_MEMBERS: TeamMember[] = [
    {
        name: "Supratim Dhara",
        role: "Organiser",
        image: "/team/supratim-dhara.jpg",
        socials: {
            github: "https://github.com/supratim1609",
            linkedin: "https://www.linkedin.com/in/supratimdhara/",
            instagram: "https://www.instagram.com/dhara_apk/"
        }
    },
    {
        name: "Diptish De",
        role: "Organiser",
        image: "/team/diptish-de.jpg",
        socials: {
            github: "https://github.com/Diptish-De",
            linkedin: "https://www.linkedin.com/in/diptish-de/",
            instagram: "https://www.instagram.com/diptish.verse/"
        }
    },
    {
        name: "Sourodeep Paul",
        role: "Organiser",
        image: "/team/sourodeep-paul.jpg",
        socials: {
            github: "https://github.com/sourodeeppaul",
            linkedin: "https://linkedin.com/in/sourodeeppaul",
            twitter: "https://x.com/sourodeeppaul",
            instagram: "https://instagram.com/sourodeeppaul"
        }
    },
    {
        name: "Ishita Chowdhury",
        role: "Tech",
        image: "/team/ishita-chowdhury.jpg",
        socials: {
            github: "https://github.com/IshitaChowdhury",
            linkedin: "https://www.linkedin.com/in/ishita-chowdhury-1035bb311",
            instagram: "https://www.instagram.com/ishita_chowdhury16"
        }
    },
    {
        name: "Koustav Singh",
        role: "Operations",
        image: "/team/koustav-singh.jpg",
        socials: {
            github: "https://github.com/koustavx08",
            linkedin: "https://linkedin.com/in/koustavx08",
            twitter: "https://x.com/koustavx08",
            instagram: "https://instagram.com/koustavx08"
        }
    },
    {
        name: "Prithwisha Biswas",
        role: "PR & Corporate Relations",
        image: "/team/prithwisha-biswas.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/prithisha-biswas-99a2a9334",
            instagram: "https://www.instagram.com/_prithwishaa_"
        }
    },
    {
        name: "Rosalia Biswas",
        role: "Social Media",
        image: "/team/rosalia-biswas.jpg",
        socials: {
            github: "https://github.com/Rosalia-code25",
            linkedin: "https://www.linkedin.com/in/rosalia-biswas-7a395a381",
            twitter: "https://x.com/rosaliaaa25",
            instagram: "https://www.instagram.com/rosalia.biswas/"
        }
    },
    {
        name: "Shinjan Sarkar",
        role: "Tech",
        image: "/team/shinjan-sarkar.jpg",
        socials: {
            github: "https://github.com/shinjansarkar",
            linkedin: "https://www.linkedin.com/in/shinjan-sarkar-544323251",
            twitter: "https://x.com/shinjan_sarkar",
            instagram: "https://www.instagram.com/shinjan_sarkar007"
        }
    },
    {
        name: "SK ARMAN",
        role: "Operations",
        image: "/team/sk-arman.jpg",
        socials: {
            github: "https://github.com/Armantech10",
            linkedin: "https://www.linkedin.com/in/sk-arman-a27bb3306",
            instagram: "https://www.instagram.com/armaan._here._"
        }
    },
    {
        name: "Smaranika Porel",
        role: "PR & Corporate Relations",
        image: "/team/smaranika-porel.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/smaranika-porel-43a11b291/",
            instagram: "https://www.instagram.com/smaranika.porel"
        }
    },
    {
        name: "Soumyajit Samanta",
        role: "Design",
        image: "/team/soumyajit-samanta.jpg",
        socials: {
            github: "https://github.com/MASKOTkun",
            linkedin: "https://in.linkedin.com/in/soumyajit-samanta-859b8731a",
            instagram: "https://www.instagram.com/iamursammy"
        }
    },
    {
        name: "Subhayan Basak",
        role: "Social Media",
        image: "/team/subhayan-basak.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/subhayan-basak-356319379",
            instagram: "https://www.instagram.com/__subhayaan__"
        }
    },
    {
        name: "Suparna Adhikari",
        role: "PR & Corporate Relations",
        image: "/team/suparna-adhikari.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/suparna-adhikari-59a599329/",
            instagram: "https://www.instagram.com/suparna_adhikari__"
        }
    },
    {
        name: "Tannishtha Baidya",
        role: "Social Media",
        image: "/team/tannishtha-baidya.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/tannishtha-baidya-105644275",
            instagram: "https://www.instagram.com/chicxluv"
        }
    },
    {
        name: "Tiasha Sarkar",
        role: "PR & Corporate Relations",
        image: "/team/tiasha-sarkar.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/tiasha-sarkar-006939367",
            instagram: "https://www.instagram.com/def.tiasha"
        }
    },
    {
        name: "Trideep Roy",
        role: "Operations",
        image: "/team/trideep-roy.jpg",
        socials: {
            linkedin: "https://www.linkedin.com/in/trideep-roy-7b15963a4",
            instagram: "https://www.instagram.com/trideeeeep"
        }
    }
];

export async function getTeamData(): Promise<TeamMember[]> {
    const SHEET_URL = process.env.NEXT_PUBLIC_TEAM_SHEET_URL;

    if (!SHEET_URL) {
        console.warn("Google Sheet URL not found in environment variables. Using fallback data.");
        return FALLBACK_MEMBERS;
    }

    try {
        const response = await fetch(SHEET_URL, { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to fetch CSV");

        const text = await response.text();
        const rows = text.split("\n").slice(1);
        const members: TeamMember[] = [];

        for (const row of rows) {
            if (!row.trim() || row.replace(/,/g, '').trim() === '') continue;

            const cols = row.split(",").map(c => c.trim().replace(/^"|"$/g, ''));
            if (cols.length < 2) continue;

            let imageUrl = "";
            const rawImageCol = cols[2];
            if (rawImageCol) {
                // Robust Google Drive ID extraction
                // Matches /file/d/ID/view... or id=ID...
                // Handles usp=drive_link, usp=sharing, etc.
                const idMatch = rawImageCol.match(/\/d\/([a-zA-Z0-9_-]+)|\?id=([a-zA-Z0-9_-]+)/);

                if (idMatch) {
                    const id = idMatch[1] || idMatch[2];
                    // Using thumbnail endpoint for better reliability and performance
                    imageUrl = `https://drive.google.com/thumbnail?id=${id}&sz=w500`;
                } else if (rawImageCol.startsWith("http")) {
                    imageUrl = rawImageCol; // Use raw URL if it's not a standard Drive link pattern
                }
            }

            members.push({
                name: cols[1] || "Unknown",
                image: imageUrl,
                socials: {
                    linkedin: cols[3] || undefined,
                    github: cols[4] || undefined,
                    instagram: cols[5] || undefined,
                    twitter: cols[6] || undefined,
                },
                role: cols[7] || "Member",
                gender: cols[8] || "M"
            });
        }

        // Filter out "See All" button artifacts or invalid entries
        const validMembers = members.filter(m => {
            const lowerName = (m.name || "").toLowerCase();
            const lowerRole = (m.role || "").toLowerCase();
            const lowerImg = (m.image || "").toLowerCase();

            // Explicitly exclude known artifacts
            if (lowerName.includes("see all") || lowerName.includes("view all")) return false;
            if (lowerRole.includes("button") || lowerRole.includes("action")) return false;

            // Check for specific artifact images if needed
            if (lowerImg.includes("arrow")) return false;

            return m.name && m.name !== "Unknown";
        });

        return validMembers.sort((a, b) => {
            const roleA = a.role.toLowerCase();
            const roleB = b.role.toLowerCase();

            const isOrgA = roleA.includes("organiser");
            const isOrgB = roleB.includes("organiser");

            // Organisers always come first
            if (isOrgA && !isOrgB) return -1;
            if (!isOrgA && isOrgB) return 1;

            if (isOrgA && isOrgB) return 0;

            // If neither are organisers, sort alphabetically by name
            return a.name.localeCompare(b.name);
        });

    } catch (error) {
        console.error("Error fetching team data:", error);
        return FALLBACK_MEMBERS;
    }
}
