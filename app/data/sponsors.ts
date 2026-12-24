export interface Sponsor {
    name: string;
    logo: string;
    innerBgClass?: string;
}

export const SPONSORS: Sponsor[] = [
    { name: "Devfolio", logo: "/sponsors/Devfolio_Logo-Colored.png" },
    { name: "Algorand", logo: "/sponsors/Algorand.jpg" },
    { name: "CodeCrafters", logo: "/sponsors/CodeCrafters.png", innerBgClass: "bg-black" },
    { name: "Duality", logo: "/sponsors/Duality.jpg", innerBgClass: "bg-[#050608]" },
    { name: "Shardeum", logo: "/sponsors/Shardeum.jpg", innerBgClass: "bg-black" },
    { name: "Mastra", logo: "/sponsors/Mastra.jpg", innerBgClass: "bg-[#0b0b0b]" },
    { name: "n8n", logo: "/sponsors/n8n.jpg", innerBgClass: "bg-[#3a0610]" },
    { name: "v0 by Vercel", logo: "/sponsors/v0.jpg", innerBgClass: "bg-black" }
];
