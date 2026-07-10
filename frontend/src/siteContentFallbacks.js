import detailing from "./assets/detailing.jpg";
import mercedes from "./assets/mercedes.png";
import m2 from "./assets/M2_PROJECT.png";
import gt3 from "./assets/ppf/gts.avif";
import m4Wrap from "./assets/m4-wrap.png";
import chromeDelete from "./assets/bento/chrome-delete.jpg";
import colantare from "./assets/bento/colantare.jpg";
import detailingBento from "./assets/bento/detailing.jpeg";
import polis from "./assets/bento/polis.jpeg";
import ppf from "./assets/bento/ppf.jpeg";

export const fallbackAddress = "Actualizeaza adresa din platforma de administrare.";

export const fallbackSocials = [
    {
        platform: "instagram",
        url: "https://www.instagram.com/cleancarclubofficial?igsh=cWZpYzR1cHJ4am5m",
    },
    {
        platform: "tiktok",
        url: "https://www.tiktok.com/@cleancarclubofficial?_t=ZN-8z9WlxXafH4&_r=1",
    },
];

export const fallbackHomeSlides = [
    { id: "slide-1", imageUrl: detailing },
    { id: "slide-2", imageUrl: mercedes },
    { id: "slide-3", imageUrl: m2 },
    { id: "slide-4", imageUrl: gt3 },
    { id: "slide-5", imageUrl: m4Wrap },
];

export const fallbackAbout = {
    title: "Despre Noi",
    watermarkText: "Clean Car Club",
    introText1: "Suntem o echipa tanara si pasionata, cu un singur scop: sa facem fiecare masina sa intoarca priviri.",
    introText2: "Am patruns cu determinare intr-o piata auto competitiva, bazandu-ne pe atentia la detalii, profesionalism si dorinta constanta de a inova.",
    servicesIntro: "La Clean Car Club, fiecare proiect este tratat ca fiind unic. Serviciile noastre imbina standardele premium cu pasiunea pentru perfectiune:",
    servicesPoints: [
        "Tuning estetic & montaj elemente personalizate",
        "Colantari auto & PPF",
        "Detailing interior & exterior la nivel profesionist",
        "Protectii ceramice pentru durabilitate si stralucire",
        "Reconditionari care redau frumusetea originala a masinii tale",
    ],
    closingText: "Pentru noi, fiecare detaliu conteaza.\nFie ca iti doresti protectie, un aspect fresh sau un design custom.\nGarantam precizie, creativitate si pasiune la fiecare pas.",
    backgroundImageUrl: detailing,
    sectionOneImageUrl: m2,
    sectionTwoImageUrl: mercedes,
};

export const fallbackServices = [
    {
        slug: "ppf",
        title: "PPF",
        description: "Protectie transparenta pentru zonele expuse, aplicata cu precizie pentru a pastra finisajul original al masinii.",
        imageUrl: ppf,
        items: [
            {
                title: "Fullbody PPF",
                description: "Protectie completa pentru caroserie, gandita pentru masinile care sunt conduse zilnic sau expuse intens.",
                price: "Pret la cerere",
                imageUrl: ppf,
            },
            {
                title: "Zone esentiale",
                description: "Capota, bara, aripi si alte zone vulnerabile, configurate in functie de masina si utilizare.",
                price: "Pret la cerere",
                imageUrl: gt3,
            },
        ],
    },
    {
        slug: "chrome-delete",
        title: "Chrome Delete",
        description: "Eliminam elementele cromate pentru un look mai agresiv si mai coerent, folosind materiale rezistente la exterior.",
        imageUrl: chromeDelete,
        items: [
            {
                title: "Pachet complet",
                description: "Rame geamuri, grila, ornamente si alte accente cromate tratate unitar.",
                price: "Pret la cerere",
                imageUrl: chromeDelete,
            },
        ],
    },
    {
        slug: "polis",
        title: "Polis si ceramica",
        description: "Corectii de vopsea si protectie ceramica pentru luciu, profunzime si intretinere mai usoara.",
        imageUrl: polis,
        items: [
            {
                title: "Silver",
                description: "Refresh vizual si protectie pentru masini care au nevoie de o imbunatatire rapida si curata.",
                price: "Pret la cerere",
                imageUrl: polis,
            },
            {
                title: "Gold",
                description: "Pachet mai complex, cu atentie sporita pentru defecte si protectie extinsa.",
                price: "Pret la cerere",
                imageUrl: polis,
            },
            {
                title: "Platinum",
                description: "Nivel premium pentru rezultate cat mai aproape de show-car.",
                price: "Pret la cerere",
                imageUrl: polis,
            },
        ],
    },
    {
        slug: "detailing",
        title: "Detailing",
        description: "Curatare si reconditionare interior/exterior pentru un aspect proaspat, curat si atent finisat.",
        imageUrl: detailingBento,
        items: [
            {
                title: "Interior detailing",
                description: "Curatare profunda, finisaje si atentie la fiecare suprafata de contact.",
                price: "Pret la cerere",
                imageUrl: detailingBento,
            },
        ],
    },
    {
        slug: "colant",
        title: "Colantare",
        description: "Schimbare de look cu folii premium, montate curat si configurate dupa stilul masinii tale.",
        imageUrl: colantare,
        items: [
            {
                title: "Gloss",
                description: "Finisaj lucios, curat si clar pentru un look OEM sau statement.",
                price: "Pret la cerere",
                imageUrl: colantare,
            },
            {
                title: "Satin / Matte",
                description: "Texturi premium pentru un rezultat mai tehnic si mai puternic vizual.",
                price: "Pret la cerere",
                imageUrl: colantare,
            },
        ],
    },
];

export const fallbackPortfolioImages = [
    { imageUrl: mercedes },
    { imageUrl: m2 },
    { imageUrl: detailingBento },
    { imageUrl: colantare },
    { imageUrl: chromeDelete },
    { imageUrl: ppf },
];

export const fallbackAiColors = [
    { name: "red", variantMode: "light_dark", lightHex: "#EF4444", darkHex: "#991B1B", hex: "#EF4444" },
    { name: "blue", variantMode: "light_dark", lightHex: "#3B82F6", darkHex: "#1D4ED8", hex: "#3B82F6" },
    { name: "black", variantMode: "single", hex: "#111827" },
    { name: "white", variantMode: "single", hex: "#F3F4F6" },
];
