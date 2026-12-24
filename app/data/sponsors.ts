export interface Sponsor {
    name: string;
    logo: string;
    innerBgClass?: string;
    /** The artwork has its own backdrop and fills the panel edge to edge */
    fill?: "cover" | "contain";
}

/** None confirmed yet. Add one here and it takes the next empty panel of the page (up to 8). */
export const SPONSORS: Sponsor[] = [];
