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

/** The team sheet links to photos on Google Drive. These are the same pictures, by Drive id, in public/team. */
const LOCAL_COPIES: Record<string, string> = {
    "1guK9sp3xdo_zuoXy716PAFxKYdauLMyW": "/team/supratim-dhara.jpg",
    "1rY-ml9Nh-0ciYD6wvbt3JZaJM8dTtvrG": "/team/diptish-de.jpg",
    "1dk3ro9abpKgO_H99vxP5Z0v5sv0shqRT": "/team/sourodeep-paul.jpg",
    "1mgi2x5iFDsLbNPIg4CDisJpeVwwR-zE_": "/team/ishita-chowdhury.jpg",
    "1ShhhaPM-qISSnfdaEhyLTeqvFNa6p5RF": "/team/koustav-singh.jpg",
    "13jfUm35lo9cr8_C9WfDKTBMz5Mtvkcpj": "/team/prithwisha-biswas.jpg",
    "15yEZepZTqjGiIHpvtVrvadQCvIBW6naN": "/team/rosalia-biswas.jpg",
    "1St00h7TfhLw4Tua-A_bVsdeBIdAKy-uQ": "/team/shinjan-sarkar.jpg",
    "1dj53A3EbHwORh-5XfaLSijVevnGGd8BE": "/team/sk-arman.jpg",
    "1ueUc8PHq8SuV1BDlOoI00R-6MhgQIyy9": "/team/smaranika-porel.jpg",
    "1zD9CHt_USjJGxIcCjgirmasLwCooyrla": "/team/soumyajit-samanta.jpg",
    "1ouvKWnO5sktRlWARWxvuuybcm_782xDJ": "/team/subhayan-basak.jpg",
    "1cLapSg81NCOzUOAg3UrCPcF49C15hldt": "/team/suparna-adhikari.jpg",
    "1v0F1ude2F3wkZDfrMTZwRoGGvw_EXmgY": "/team/tannishtha-baidya.jpg",
    "1nca3OfxEZStApk6jkVf0sZe1ZnRo-4i1": "/team/tiasha-sarkar.jpg",
    "1_PDajuQUMl47q2Y_-V5Zq-MqUtKOpVwG": "/team/trideep-roy.jpg",
};

/** The local copy when there is one: sharper, quicker, and FACES knows how to crop it. A new photo in the sheet is used as it is. */
export const localPhoto = (url: string) => LOCAL_COPIES[/drive\.google\.com.*[?&]id=([\w-]+)/.exec(url)?.[1] ?? ""] ?? url;
