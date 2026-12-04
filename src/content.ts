import type { Animation } from "./animation";

export const school = {
  name: "Pelgulinna Kool",
  motto: ["Vali", "loo", "tee"] as const,
  address: "Mulla 7, Tallinn 10611",
  email: "pelgulinna@pelgulinna.edu.ee",
  phone: "673 34 43",
  website: "https://pelgulinnakool.ee",
  admissionsUrl: "https://pelgulinnakool.ee/vastuvott",
  logoSrc: "https://strapi.pelgulinnakool.ee/uploads/pglogo_e3f0c9d580.png",
};

export const colors = {
  blue: "#4747ff",
  red: "#fe4848",
  yellow: "#fff400",
  purple: "#1b1464",
  ink: "#101828",
};

export type Tone = "red" | "blue" | "yellow" | "purple" | "lime" | "peach";

export const tones: Record<Tone, { solid: string; tint: string; ink: string }> = {
  red: { solid: "#fe4848", tint: "#ffeaea", ink: "#fe4848" },
  blue: { solid: "#4747ff", tint: "#ececff", ink: "#4747ff" },
  yellow: { solid: "#fff400", tint: "#fffbc4", ink: "#1b1464" },
  purple: { solid: "#1b1464", tint: "#ecebf6", ink: "#1b1464" },
  lime: { solid: "#b5ec5b", tint: "#effcd9", ink: "#1b1464" },
  peach: { solid: "#ffb37a", tint: "#fff0de", ink: "#fe4848" },
};

export const fonts = {
  pixel: { family: '"Silkscreen", ui-monospace, monospace', weight: 400, tracking: -0.125, grid: 8 },
};

export type FontName = keyof typeof fonts;

export type IconName =
  | "bell"
  | "clock"
  | "pencil"
  | "bowl"
  | "ball"
  | "calendar"
  | "sign"
  | "robot"
  | "cube"
  | "code"
  | "rocket"
  | "brush"
  | "film"
  | "frame"
  | "gallery"
  | "cap";

export type Picture = { src: string; alt: string };

export type Entry = {
  label?: string;
  title?: string;
  text?: string | string[];
  chips?: string[];
  images?: Picture[];
  font?: FontName;
  animation?: Animation;
};

export type Side = "up" | "down";

export type Milestone = Entry & { id: string; icon: IconName; tone: Tone; side?: Side };

export const hero = {
  eyebrow: "Tulevasele 1. klassi õpilasele",
  title: ["Sinu kooliteekond", "algab siit."],
  highlight: "kooliteekond",
  lead: "Keri alla ja ajatelg liigub vasakult paremale. Vaata, milline on esimene kooliaasta Pelgulinna Koolis ja kuidas teekond hargneb kaheks.",
  scroll: "Keri alla",
};

export const firstGrade: { marker: string; milestones: Milestone[] } = {
  marker: "1. klass",
  milestones: [
    {
      id: "aktus",
      label: "1. september",
      title: "Esimene koolipäev",
      text: [
        "Kõik algab piduliku aktusega aulas.",
        "Koos sinuga alustavad ka 9. klassid, kelle jaoks on see viimane kooliaasta.",
      ],
      images: [
        { src: "/pildid/aktus-1.svg", alt: "Aktus aulas" },
        { src: "/pildid/aktus-2.svg", alt: "Esimene klass koos õpetajaga" },
        { src: "/pildid/aktus-3.svg", alt: "Lilled ja uued koolikotid" },
      ],
      icon: "bell",
      tone: "red",
    },
    {
      id: "kell",
      label: "Kell 9.00",
      title: "Koolipäev algab",
      text: "1. klassi koolipäev algab kell 9.00, veidi hiljem kui suurematel.",
      icon: "clock",
      tone: "blue",
    },
    {
      id: "tund",
      label: "Tunnis",
      title: "Õpime õppima",
      text: "Üldõpetus, õpijuhised ja sõnaline tagasiside numbrite asemel.",
      icon: "pencil",
      tone: "yellow",
      chips: ["Informaatika", "Rütmika"],
    },
    {
      id: "sookla",
      label: "Söögivahetund",
      title: "Pelgu parim koolisöökla",
      text: "Tasuta hommikupuder, salatilaud ja igal toidukorral ka veganvalik.",
      images: [
        { src: "/pildid/sookla-1.svg", alt: "Koolisöökla" },
        { src: "/pildid/sookla-2.svg", alt: "Salatilaud" },
      ],
      icon: "bowl",
      tone: "lime",
    },
    {
      id: "kpk",
      label: "Pärast tunde",
      title: "Kogupäevakool",
      text: [
        "Pärast tunde saab jääda kogupäevakooli.",
        "Huvitegevus, söömine ning mängud õues ja toas.",
        "Osalemine on tasuta.",
        "Toit ja ujumine on tasulised.",
      ],
      icon: "ball",
      tone: "blue",
      chips: ["13.30 huvitegevus", "14.45 õues ja toas"],
    },
    {
      id: "aasta",
      label: "Kooliaasta",
      title: "Aasta täis sündmusi",
      chips: ["Muusikapäev", "Stiilinädal", "Jõulukontsert", "Sõbrapäev", "Kevadkontsert"],
      images: [
        { src: "/pildid/aasta-1.svg", alt: "Muusikapäev" },
        { src: "/pildid/aasta-2.svg", alt: "Jõulukontsert" },
        { src: "/pildid/aasta-3.svg", alt: "Kevadkontsert" },
      ],
      icon: "calendar",
      tone: "peach",
    },
  ],
};

export const fork: Entry & { icon: IconName } = {
  label: "1. klassi lõpus",
  title: "Vali oma suund",
  text: "Siit läheb teekond kaheks.",
  icon: "sign",
};

export type TrackItem = Entry & { icon: IconName };

export type TrackKey = "digi" | "kunst";

export type Track = {
  title: string;
  tagline: string;
  branch: Side;
  color: string;
  tint: string;
  ink: string;
  font?: FontName;
};

export type Row = { grade: string } & Record<TrackKey, TrackItem>;

export const tracks: Record<TrackKey, Track> & { rows: Row[] } = {
  digi: {
    title: "Digisuund",
    tagline: "Tehnoloogiat ei ainult kasutata, seda ka luuakse.",
    font: "pixel",
    branch: "up",
    color: "#fe4848",
    tint: "#ffeaea",
    ink: "#fe4848",
  },
  kunst: {
    title: "Kunstisuund",
    tagline: "Loovuse, julguse ja eneseväljenduse kasvulava.",
    branch: "down",
    color: "#fff400",
    tint: "#fffbc4",
    ink: "#1b1464",
  },
  rows: [
    {
      grade: "2.–6. klass",
      digi: {
        title: "Avastaja",
        text: "Informaatika põhitõed, programmeerimine, robootika, 3D-disain ja tehisaru.",
        icon: "robot",
      },
      kunst: {
        title: "Avastaja",
        text: "Kunstitunnid väikestes rühmades: maal, joonistus, vormiõpetus ja trükigraafika.",
        icon: "brush",
      },
    },
    {
      grade: "7.–8. klass",
      digi: {
        title: "Looja",
        text: "Ideed, töövõtted ja praktilised oskused oma loovtöö jaoks.",
        icon: "cube",
      },
      kunst: {
        title: "Looja",
        text: "Kunstitunde täiendavad disaini- ja animatsioonitunnid.",
        icon: "film",
      },
    },
    {
      grade: "8. klass",
      digi: {
        title: "Loovtöö ja digipraktika",
        text: "Loovtöö, milles on midagi ise digivahenditega loodut, ja nädalane digipraktika.",
        icon: "code",
      },
      kunst: {
        title: "Näitus ja kunstipraktika",
        text: "Loovtöö avalikul näitusel ja nädalane kunstipraktika looduses ning linnas.",
        icon: "frame",
      },
    },
    {
      grade: "9. klass",
      digi: {
        title: "Valmis järgmiseks sammuks",
        text: "Probleemilahendus, digitaalne kirjaoskus ja turvaline tehnoloogiakasutus.",
        icon: "rocket",
      },
      kunst: {
        title: "Galeriinäitus",
        text: "Näituseprojekt, mida esitletakse avalikus galeriis.",
        images: [{ src: "/pildid/naitus-1.svg", alt: "Õpilaste näitus galeriis" }],
        icon: "gallery",
      },
    },
  ],
};

export const upKey: TrackKey = tracks.digi.branch === "up" ? "digi" : "kunst";
export const downKey: TrackKey = upKey === "digi" ? "kunst" : "digi";
export const upTrack = tracks[upKey];
export const downTrack = tracks[downKey];

export const outro: Entry & { cta: string; target: string } = {
  label: "9. klassi lõpus",
  title: "Kaks teed, üks kool",
  text: "Lõpukell aprillis, lõpueksamid kevadel ja juunis pidulik lõpuaktus.",
  cta: "Tule meile 1. klassi",
  target: "#tule",
};

export const admissions = {
  label: "Vastuvõtt 1. klassi",
  title: "Tule meile 1. klassi!",
  lead: "Kõik see algab sinu esimesest koolipäevast.",
  steps: [
    {
      title: "Esita taotlus",
      text: "Elukohajärgse kooli määramise taotluse saad esitada Tallinna e-keskkonnas LAUR.",
    },
    {
      title: "Saada dokumendid",
      text: "Avaldus, tervisekaart ja koolivalmiduskaart (kui on olemas) ning digitaalne dokumendifoto õpilaspileti jaoks.",
    },
    {
      title: "Kohtume kevadel",
      text: "Dokumendid saad saata e-postiga või tuua kaasa lastevanemate koosolekule kevadel 2027.",
    },
  ],
  contact: "Vastuvõtu kohta nõustab kooli kantselei",
  primary: "Vastuvõtu info",
  secondary: "Vaata algusest",
};
