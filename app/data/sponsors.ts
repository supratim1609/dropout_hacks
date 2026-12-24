/** No sponsors or partners are confirmed yet. Set to true to bring both home page sections back. */
export const SHOW_ALLIANCE: boolean = false;

export interface Sponsor {
    name: string;
    logo: string;
    innerBgClass?: string;
    /** The artwork has its own backdrop and fills the panel edge to edge */
    fill?: "cover" | "contain";
}

export const SPONSORS: Sponsor[] = [
    { name: "Devfolio", logo: "/sponsors/web/devfolio.webp" },
    { name: "Algorand", logo: "/sponsors/web/algorand.webp" },
    { name: "CodeCrafters", logo: "/sponsors/web/codecrafters.webp", innerBgClass: "bg-[#10131f]" },
    { name: "Duality", logo: "/sponsors/web/duality.webp", innerBgClass: "bg-[#050608]", fill: "cover" },
    { name: "Shardeum", logo: "/sponsors/web/shardeum.webp", innerBgClass: "bg-black", fill: "cover" },
    { name: "Mastra", logo: "/sponsors/web/mastra.webp", innerBgClass: "bg-[#0b0b0b]", fill: "contain" },
    { name: "n8n", logo: "/sponsors/web/n8n.webp", innerBgClass: "bg-[#3a0610]", fill: "cover" },
    { name: "v0 by Vercel", logo: "/sponsors/web/v0.webp", innerBgClass: "bg-black", fill: "cover" }
];
