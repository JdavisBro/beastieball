import JSZip from "jszip";
import { WorkshopData } from "./types";
import { LocalizationFunction } from "../localization/useLocalization";
import { MoveEffect, MoveEffectType } from "../data/MoveData";
import abilities from "../data/abilities";
import BEASTIE_DATA from "../data/BeastieData";

const ID_CHARS = "0123456789BCDFGHJKLMNPQRTVWXY";

const DATE_OFFSET = 25569;

export function newWorkshopData(): WorkshopData {
  const id_date = Math.floor(
    (DATE_OFFSET + new Date().getTime() / 1000 / 60 / 60 / 24) * 100,
  );

  return {
    name: "",
    description: "",
    author: "",
    url: "",
    major_version: "0",
    minor_version: "0",
    internal_id:
      new Array(6)
        .fill(0)
        .map(() => ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)])
        .reduce((p, v) => p + v) + id_date,
    finished: "0.0",
    plays: [],
    music: [],
    beasties: [],
  };
}

function loadIni(ini: string): Record<string, Record<string, string | number>> {
  const regex = /^(?:\[(.+?)\]|(.+?)\s* ?= ?("[\w\W]*?"|[\d-.]+))/gm;
  let match;
  let header = "";
  const out: Record<string, Record<string, string | number>> = {};
  while ((match = regex.exec(ini)) !== null) {
    const [, newHeader, name, value] = match;
    if (newHeader) {
      header = newHeader;
    } else {
      if (!(header in out)) out[header] = {};
      out[header][name] =
        value[0] == '"' ? value.slice(1, value.length - 1) : Number(value);
    }
  }
  return out;
}

function findAbilityByName(name: string, L: LocalizationFunction) {
  for (const ability of Object.values(abilities))
    if (name == L(ability.name)) return ability;
  return Object.values(abilities)[0];
}

function commaSplit(text: string | number) {
  return String(text)
    .split(",")
    .map((sub) => sub.trim());
}

export function loadPlayFromIni(ini: string, L: LocalizationFunction) {
  const data = loadIni(ini);
  const effects: MoveEffect[] = [];
  const effSplit = commaSplit(data?.effects?.effects ?? "");
  for (let i = 0; i < effSplit.length; i += 3) {
    if (effSplit.length < i + 3) break;
    const eff = Number(effSplit[i]) as MoveEffectType;
    effects.push({
      eff: eff,
      targ: Number(effSplit[i + 1] ?? 0),
      pow:
        eff == MoveEffectType.TraitSet
          ? findAbilityByName(effSplit[i + 2], L).id
          : Number(effSplit[i + 2] ?? 0),
    } as MoveEffect);
  }
  return {
    name: String(data?.basic?.name ?? ""),
    type: Number(data?.basic?.type ?? 0),
    pow: Number(data?.basic?.pow ?? 0),
    use: Number(data?.basic?.use ?? 0),
    target: Number(data?.basic?.target ?? 0),
    effects: effects,
    learnedby: commaSplit(data?.distribution?.learnedby ?? "")
      .map((beastieName) =>
        [...BEASTIE_DATA.values()].find(
          (beastie) => L(beastie.name, undefined, true) == beastieName,
        ),
      )
      .filter((beastie) => !!beastie)
      .map((beastie) => beastie.id),
  };
}

export async function loadZip(
  file: File | undefined,
  L: LocalizationFunction,
): Promise<WorkshopData | undefined> {
  if (!file) return undefined;
  const zip = await JSZip.loadAsync(file);
  const files = zip.files;
  const configIni = Object.keys(files).find((name) =>
    name.endsWith("config.ini"),
  );
  if (!configIni) return undefined;
  const defaultData = newWorkshopData();
  const config = loadIni((await zip.file(configIni)?.async("string")) ?? "");
  const workshopData: WorkshopData = {
    name: (config?.general?.name as string) ?? defaultData.name,
    description:
      (config?.general?.description as string) ?? defaultData.description,
    author: (config?.general?.author as string) ?? defaultData.author,
    url: (config?.general?.url as string) ?? defaultData.url,
    major_version:
      (config?.general?.major_version as string) ?? defaultData.major_version,
    minor_version:
      (config?.general?.minor_version as string) ?? defaultData.minor_version,
    internal_id:
      (config?.general?.internal_id as string) ?? defaultData.internal_id,
    finished: (config?.general?.finished as string) ?? defaultData.finished,
    plays: [],
    music: [],
    beasties: [],
  };
  const baseDir = configIni.slice(0, configIni.length - 10);
  const dirs: string[] = [];
  zip.folder(baseDir)?.forEach((path, file) => {
    if (file.dir) dirs.push(path);
  });
  dirs.sort();
  for (const dir of dirs) {
    const playData = zip.file(baseDir + dir + "play_data.ini");
    if (playData) {
      workshopData.plays.push(
        loadPlayFromIni(await playData.async("string"), L),
      );
    }
  }
  return workshopData;
}
