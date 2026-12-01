import JSZip from "jszip";
import { WorkshopData, WorkshopPlay } from "./types";
import { LocalizationFunction } from "../localization/useLocalization";
import { MoveEffectType } from "../data/MoveData";
import abilities from "../data/abilities";
import BEASTIE_DATA from "../data/BeastieData";

function iniValueToString(value: any) {
  switch (typeof value) {
    case "number":
      return String(value);
    case "object":
      if (Array.isArray(value)) return value.join(",");
      break;
    case "string":
      return `"${value}"`;
  }
  return `"${value}"`;
}

function createIni(data: Record<string, Record<string, any>>) {
  return Object.keys(data)
    .flatMap((header) =>
      [`[${header}]`].concat(
        Object.keys(data[header]).map(
          (key) => `${key}=${iniValueToString(data[header][key])}`,
        ),
      ),
    )
    .join("\n");
}

/* prettier-ignore */
const BANNED_FILENAMES = [
  "CON", "PRN", "AUX", "NUL",
  "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9",
  "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
  ".", "..",
]

function sanitizeFilename(name: string, doneFilenames?: string[]) {
  let filename = name.replace(/[:\\\/<>"|?*]/g, "-");
  if (
    BANNED_FILENAMES.includes(filename) ||
    filename.endsWith(" ") ||
    filename.endsWith(".")
  )
    filename += "_";
  let finalFilename = filename;
  if (doneFilenames !== undefined) {
    let index = 1;
    while (doneFilenames.includes(finalFilename)) {
      finalFilename = filename + "." + index;
      index += 1;
    }
    doneFilenames.push(finalFilename);
  }
  return finalFilename;
}

export function createPlayIni(play: WorkshopPlay, L: LocalizationFunction) {
  return createIni({
    basic: {
      name: play.name,
      type: play.type,
      use: play.use,
      pow: play.pow,
      target: play.target,
    },
    effects: {
      effects: play.effects
        .flatMap((effect) => [
          effect.eff,
          effect.targ,
          effect.eff == MoveEffectType.TraitSet
            ? L(abilities[effect.pow].name)
            : effect.pow,
        ])
        .join(","),
    },
    distribution: {
      learnedby: play.learnedby
        .map((beastie) =>
          L(BEASTIE_DATA.get(beastie)?.name ?? "", undefined, true),
        )
        .join(","),
    },
  });
}

export function saveZip(workshopData: WorkshopData, L: LocalizationFunction) {
  const zip = new JSZip();
  const base = sanitizeFilename(workshopData.name || "Unnamed Mod");
  zip.file(
    `${base}/config.ini`,
    createIni({
      general: {
        name: workshopData.name,
        description: workshopData.description,
        author: workshopData.author,
        url: workshopData.url,
        major_version: workshopData.major_version,
        minor_version: workshopData.minor_version,
        internal_id: workshopData.internal_id,
        finished: workshopData.finished,
      },
    }),
  );
  const playFilenames: string[] = [];
  for (const play of workshopData.plays) {
    zip.file(
      `${base}/Plays/${sanitizeFilename(play.name, playFilenames)}/play_data.ini`,
      createPlayIni(play, L),
    );
  }
  zip.generateAsync({ type: "blob" }).then(function (content) {
    const a = document.createElement("a");
    a.download = `${base}.zip`;
    a.href = URL.createObjectURL(content);
    a.click();
  });
}
