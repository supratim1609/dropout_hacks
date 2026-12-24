/** Where the head sits in each team photo, so the crop can be built around it. */
export interface Face {
    /** Photo height divided by its width */
    ratio: number;
    /** Centre of the head, as a fraction of the photo */
    x: number;
    y: number;
    /** Width of the head, as a fraction of the photo's width */
    size: number;
}

export const FACES: Record<string, Face> = {
    "/team/supratim-dhara.jpg": { ratio: 1.289, x: 0.545, y: 0.35, size: 0.52 },
    "/team/diptish-de.jpg": { ratio: 0.9375, x: 0.465, y: 0.3, size: 0.28 },
    "/team/sourodeep-paul.jpg": { ratio: 0.999, x: 0.485, y: 0.23, size: 0.27 },
    "/team/ishita-chowdhury.jpg": { ratio: 1.501, x: 0.49, y: 0.34, size: 0.26 },
    "/team/koustav-singh.jpg": { ratio: 1, x: 0.475, y: 0.5, size: 0.28 },
    "/team/prithwisha-biswas.jpg": { ratio: 0.98, x: 0.505, y: 0.215, size: 0.15 },
    "/team/rosalia-biswas.jpg": { ratio: 0.866, x: 0.49, y: 0.37, size: 0.38 },
    "/team/shinjan-sarkar.jpg": { ratio: 1.5, x: 0.565, y: 0.385, size: 0.165 },
    "/team/sk-arman.jpg": { ratio: 1, x: 0.4, y: 0.285, size: 0.185 },
    "/team/smaranika-porel.jpg": { ratio: 1, x: 0.465, y: 0.3, size: 0.34 },
    "/team/soumyajit-samanta.jpg": { ratio: 1.025, x: 0.425, y: 0.335, size: 0.32 },
    "/team/subhayan-basak.jpg": { ratio: 1.334, x: 0.5, y: 0.345, size: 0.215 },
    "/team/suparna-adhikari.jpg": { ratio: 1.334, x: 0.53, y: 0.34, size: 0.225 },
    "/team/tannishtha-baidya.jpg": { ratio: 1.334, x: 0.455, y: 0.51, size: 0.2 },
    "/team/tiasha-sarkar.jpg": { ratio: 1.334, x: 0.51, y: 0.435, size: 0.32 },
    "/team/trideep-roy.jpg": { ratio: 1.7775, x: 0.485, y: 0.508, size: 0.105 },
};
