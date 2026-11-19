import { defineConfig, loadEnv } from "vite";
import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import {
  writeFile,
  createWriteStream,
  readFileSync,
  mkdirSync,
  existsSync,
} from "fs";
import { LinkItem, SitemapStream } from "sitemap";

type SupportedLanguage = "en" | "ru" | "zh-CN" | "es" | "pt-BR" | "ja";
const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  "en",
  "ru",
  "zh-CN",
  "es",
  "pt-BR",
  "ja",
];

import loc from "./src/localization/languages/en/site.json";
type LanguageData = { [key: string]: LanguageData | string };
const LOC: LanguageData = loc;

import beastie_data from "./src/data/raw/beastie_data.json";
const BEASTIE_DATA: Record<string, { name: string; desc: string }> =
  beastie_data;
import beastie_names from "./src/localization/beastie_names.json";
const BEASTIE_NAMES: Record<
  string,
  Record<SupportedLanguage, string>
> = beastie_names;

type PrerenderPage = {
  name: string;
  description: string;
  image: string;
  path: string;
  useBranding?: boolean;
  isDirectory?: boolean;
  noLoc?: boolean;
  usesLoc?: string;
  pathSuffix?: string;
};

const PRERENDER_PAGES: PrerenderPage[] = [
  {
    name: "Beastieball.info",
    description: "common.description",
    image: "/ball.png",
    path: "/",
  },
  {
    name: "notFound.title",
    description: "common.description",
    useBranding: true,
    image: "/ball.png",
    path: "/404",
  },
  {
    name: "beastiepedia.title",
    description: "beastiepedia.description",
    image: "/gameassets/sprMainmenu/0.png",
    path: "/beastiepedia/",
  },
  {
    name: "playdex.title",
    description: "playdex.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/6.png",
    path: "/playdex/",
  },
  {
    name: "map.title",
    description: "map.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/3.png",
    path: "/map/",
  },
  {
    name: "teams.title",
    description: "teams.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/20.png",
    path: "/team/",
  },
  {
    name: "teams.viewer.title",
    description: "teams.viewer.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/8.png",
    path: "/team/viewer/",
  },
  {
    name: "teams.builder.title",
    description: "teams.builder.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/18.png",
    path: "/team/builder/",
  },
  {
    name: "teams.encounters.title",
    description: "teams.encounters.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/27.png",
    path: "/team/encounters/",
    usesLoc: "encounters",
  },

  {
    name: "randomizer.title",
    description: "randomizer.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/29.png",
    path: "/randomizer/",
  },

  {
    name: "Workshop",
    description: "Beastie Workshop Mod Editor",
    useBranding: true,
    image: "/gameassets/sprMainmenu/12.png",
    path: "/workshop/",
  },

  {
    name: "Daily",
    description: "Daily games for Beastieball",
    useBranding: true,
    image: "/gameassets/sprMainmenu/25.png",
    path: "/daily/",
  },
  {
    name: "Beastdle",
    description: "Beastieball Beastie Guessing Game!",
    useBranding: true,
    image: "/gameassets/sprMainmenu/25.png",
    path: "/daily/beastdle/",
  },
  {
    name: "Blurry",
    description: "Blurry Beastie Guessing Game",
    useBranding: true,
    image: "/gameassets/sprMainmenu/29.png",
    path: "/daily/blurry/",
  },

  {
    name: "Secrets",
    description: "common.description",
    useBranding: true,
    image: "/gameassets/sprMainmenu/27.png",
    path: "/secrets/",
  },
  {
    name: "Modding",
    description: "Modding Tools for Beastieball",
    useBranding: true,
    image: "/gameassets/sprMainmenu/12.png",
    path: "/modding/",
    noLoc: true,
  },
  {
    name: "Save Viewer",
    description: "Save Viewer/Editor for Beastieball",
    useBranding: true,
    image: "/gameassets/sprMainmenu/10.png",
    path: "/modding/save/",
    noLoc: true,
  },
  {
    name: "Level Viewer",
    description: "Level Viewer for Beastieball",
    useBranding: true,
    image: "/gameassets/sprMainmenu/3.png",
    path: "/modding/level/",
    noLoc: true,
  },
];

function getSiteLoc(
  loc: LanguageData,
  key: string,
  placeholders?: Record<string, string>,
) {
  let current: string | LanguageData = loc;
  for (const fragment of key.split(".")) {
    if (typeof current == "string") {
      break;
    }
    current = current[fragment];
    if (current === undefined) {
      console.log("Loc key not found:", key);
      return key;
    }
  }
  const value = typeof current == "string" ? current : key;
  return placeholders
    ? value.replace(/\{(.+?)\}/g, (match, g1) => placeholders[g1] ?? match)
    : value;
}

function getBeastieName(beastie_name: string, lang: SupportedLanguage) {
  return beastie_name.startsWith("¦")
    ? BEASTIE_NAMES[beastie_name.slice(1, beastie_name.length - 1)][lang]
    : beastie_name;
}

function generateSitemap(url: string, env: Record<string, string>) {
  const beasties: ((lang: SupportedLanguage) => string)[] = Object.keys(
    BEASTIE_DATA,
  ).map(
    (id) => (lang) =>
      `beastiepedia/${getBeastieName(BEASTIE_DATA[id].name, lang)}`,
  );
  const experimental = env.VITE_EXPERIMENTAL == "true";

  let redirect_rules = "";
  const indexHtml = readFileSync("dist/index.html").toString();
  const branding = "Beastieball.info";
  for (const lang of SUPPORTED_LANGUAGES) {
    const game_loc: Record<string, string> = JSON.parse(
      readFileSync(`src/localization/languages/${lang}/game.json`).toString(),
    );
    const lang_site = existsSync(
      `src/localization/languages/${lang}/site.json`,
    );
    const site_loc: LanguageData = JSON.parse(
      readFileSync(
        `src/localization/languages/${lang_site ? lang : "en"}/site.json`,
      ).toString(),
    );
    const other_locs: Record<string, LanguageData> = {
      encounters: JSON.parse(
        readFileSync(
          `src/localization/languages/${lang_site ? lang : "en"}/site_encounters.json`,
        ).toString(),
      ),
    };
    const pathPrefix = lang == "en" ? "" : `/${lang.toLowerCase()}`;
    const prerender_pages: PrerenderPage[] = [
      ...PRERENDER_PAGES,
      ...Object.values(BEASTIE_DATA).map((beastie) => {
        const name = getBeastieName(beastie.name, lang);
        const name_en = getBeastieName(beastie.name, "en");
        redirect_rules += `${pathPrefix}/beastiepedia/${encodeURIComponent(name)} ${pathPrefix}/beastiepedia/${encodeURIComponent(name)}_page.html 200\n`;
        return {
          name: getSiteLoc(site_loc, "beastiepedia.titleBeastie", {
            beastie: name,
          }),
          description:
            game_loc[beastie.desc.slice(1, beastie.desc.length - 1)] ??
            beastie.desc,
          image: `/icons/${name_en}.png`,
          path: `/beastiepedia/${name}`,
          noLoc: true,
          pathSuffix: "_page",
        };
      }),
    ];
    for (const page of prerender_pages) {
      const loc = page.usesLoc ? other_locs[page.usesLoc] : site_loc;
      const title = page.noLoc ? page.name : getSiteLoc(loc, page.name);
      const placeholders: Record<string, string> = {
        TITLE:
          (experimental ? "🧪 " : "") +
          (page.useBranding
            ? getSiteLoc(site_loc, "common.title", { page: title })
            : title),
        DESCRIPTION: page.noLoc
          ? page.description
          : getSiteLoc(loc, page.description),
        IMAGE: page.image,
        PATH: pathPrefix + page.path,
      };
      const html = indexHtml.replace(
        /\{\{([A-Z]+?)\}\}/g,
        (match, g1) => placeholders[g1] ?? match,
      );
      const dir = page.path.endsWith("/");
      if (dir) mkdirSync(`dist${pathPrefix}${page.path}`, { recursive: true });
      const path = `dist${pathPrefix}${page.path}${page.pathSuffix ?? ""}${dir ? "index" : ""}.html`;
      writeFile(path, html, () => {});
    }
  }
  const redirect_rules_in = readFileSync("dist/_redirects").toString();
  writeFile(
    "dist/_redirects",
    redirect_rules_in.replace("# INSERT", redirect_rules),
    () => {},
  );

  const paths: (string | ((lang: SupportedLanguage) => string))[] = [
    "",
    "beastiepedia/",
    ...beasties,
    "playdex/",
    "map/",
    "team/viewer/",
    "team/builder/",
  ];
  const sitemap = new SitemapStream({ hostname: url });
  const writeStream = createWriteStream("dist/sitemap.xml");
  sitemap.pipe(writeStream);
  for (const lang of SUPPORTED_LANGUAGES) {
    for (const path of paths) {
      const links: LinkItem[] = [];
      for (const lang2 of SUPPORTED_LANGUAGES) {
        links.push({
          lang: lang2,
          url:
            (lang2 == "en" ? "/" : `/${lang2}/`) +
            (typeof path == "function" ? path(lang2) : path),
        });
      }
      sitemap.write({
        url:
          (lang == "en" ? "/" : `/${lang}/`) +
          (typeof path == "function" ? path(lang) : path),
        links: links,
      });
    }
  }
  sitemap.end();
  writeFile("dist/robots.txt", `Sitemap: ${url}/sitemap.xml`, () => {});
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const url = env.VITE_URL != "" ? env.VITE_URL : "https://beastieball.info";
  return {
    build: {
      sourcemap: true,
      rollupOptions: {
        external: (file) =>
          file.includes("@iwer") || file.includes("xr/dist/emulate.js"), // exclude VR emulation
      },
    },
    plugins: [
      // basicSsl(), // use for testing VR
      react(),
      {
        name: "Sitemap",
        closeBundle() {
          generateSitemap(url, env);
        },
      },
    ],
  };
});
