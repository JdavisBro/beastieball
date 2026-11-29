import { useNavigate, useParams } from "react-router-dom";

import styles from "./Encounters.module.css";
import ENCOUNTER_DATA, {
  Encounter,
  EncounterDataType,
} from "../../data/EncounterData";
import Header from "../../shared/Header";
import OpenGraph from "../../shared/OpenGraph";
import BeastieRenderProvider from "../../shared/beastieRender/BeastieRenderProvider";
import EncounterBeastieElem, {
  encounterToTeamBeastie,
} from "./EncounterBeastieElem";
import getLevelBonus from "./getLevelBonus";
import { Fragment, useState } from "react";
import MoveModalProvider from "../../shared/MoveModalProvider";
import useLocalization, {
  LocalizationFunction,
} from "../../localization/useLocalization";
import AiInfo from "./AiInfo";
import { createPid } from "../Builder/createBeastie";
import BeastieSelect from "../../shared/BeastieSelect";

declare global {
  interface Window {
    encounter?: Encounter;
    ENCOUNTER_DATA: EncounterDataType;
  }
}

export const ENCOUNTER_LIST = Object.values(ENCOUNTER_DATA);

export function encounterPrettyName(name: string) {
  return name
    .replace(/_/g, " ")
    .replace(/(?:^| )[a-z]/g, (m) => m.toUpperCase())
    .replace(/[^ \d]\d/g, (match) => match[0] + " " + match[1]);
}

// only rowdy bosses, overworld ranked coaches, valerie. can be "defeated"
const BOSSES_MAP: Record<
  string,
  string | ((L: LocalizationFunction) => string)
> = {
  kaz: "¦socialssetup_classsocial_005¦",
  riven: "¦socialssetup_classsocial_003¦",
  science: "¦socialssetup_classsocial_007¦",
  pirate: "¦socialssetup_classsocial_004¦",
  celeb: "¦socialssetup_classsocial_006¦",
  streamer: "¦socialssetup_classsocial_009¦",
  academy: "¦Headmaster_Create0npcname_001¦",
  warrior: "¦socialssetup_classsocial_010¦",
  coral_shroom_0: "¦beastiesetup_name_003¦",
  shroom_path_boss: "¦beastiesetup_name_004¦",
  reserve_boss: "¦beastiesetup_name_002¦",

  redd: "¦Redd_Create0npcname_001¦", // always true

  // non-defeatable
  default: "Default", // can't
  racer: "¦Racer_Create0npcname_001¦", // no defeated_ tag
  cycle: "¦Cycle_Create0npcname_001¦", // no defeated_ tag
  redd2: (L) => L("¦Redd_Create0npcname_001¦") + " 2", // no defeated_ tag
  mask: "¦Mask_Create0npcname_001¦", // no defeated_ tag
  champion: "¦Valerie_Create0npcname_001¦",
};

const DEFEATABLE_BOSSES = [
  "kaz",
  "riven",
  "science",
  "pirate",
  "celeb",
  "streamer",
  "academy",
  "warrior",
  "coral_shroom_0",
  "shroom_path_boss",
  "reserve_boss",
  "champion",
];

export default function Encounters() {
  const { L, getLink } = useLocalization();

  const navigate = useNavigate();
  const encounterId = useParams().encounterId;
  const encounter = encounterId ? ENCOUNTER_DATA[encounterId] : undefined;
  const [bossesDefeated, setBossesDefeated] = useState<Record<string, boolean>>(
    { redd: true },
  );

  const [overwrittenTrained, setOverwrittenTrained] = useState<
    undefined | number
  >(undefined);
  const [beastieFilter, setBeastieFilter] = useState<undefined | string>(
    "shroom_b",
  );

  const isBattleTower = encounterId == "bt";

  window.encounter = encounter;
  window.ENCOUNTER_DATA = ENCOUNTER_DATA;

  const bonus_levels =
    encounter && encounter.scales
      ? getLevelBonus(
          typeof encounter.scales == "string" ? encounter.scales : "redd",
          bossesDefeated,
        )
      : 0;

  const sep = L("teams.encounters.sep");

  const scalesBossKey = encounter
    ? BOSSES_MAP[
        typeof encounter.scales == "string" ? encounter.scales : "redd"
      ]
    : undefined;
  const scalesBossName = scalesBossKey
    ? typeof scalesBossKey == "string"
      ? L(scalesBossKey)
      : scalesBossKey(L)
    : "";

  const [seedOptions, setSeedOptions] = useState(false);
  const [originSeed, setOriginSeed] = useState<
    Record<string, Record<number, [string, number] | undefined>>
  >({});

  const openTeamInBuilder = (forceLevel?: number) => {
    if (!encounter) {
      return;
    }
    const team = encounter.team.slice(0, 5).map((encBeastie, index) => {
      const fromEncounterId = encBeastie.from_encounter ?? encounter.id;
      const fromEncounterIndex = encBeastie.from_encounter_index ?? index;
      const [encounterId, encounterIndex] =
        seedOptions &&
        originSeed[fromEncounterId] &&
        originSeed[fromEncounterId][fromEncounterIndex]
          ? originSeed[fromEncounterId][fromEncounterIndex]
          : [fromEncounterId, fromEncounterIndex];

      return encounterToTeamBeastie(
        createPid(),
        encBeastie,
        forceLevel ?? encBeastie.level + bonus_levels,
        encounterId,
        encounterIndex,
        encounter,
        overwrittenTrained,
        L,
      );
    });
    localStorage.setItem("teamBuilderTeam", JSON.stringify(team));
    navigate("/team/builder/");
  };
  const openInBuilderDisabled = !(encounter && encounter.team.length);

  const [isLevelOverwritten, setIsLevelOverwritten] = useState(false);
  const [levelOverwrite, setLevelOverwrite] = useState(50);

  return (
    <>
      <OpenGraph
        title={L("common.title", {
          page: L("teams.encounters.title"),
        })}
        description={L("teams.encounters.description")}
        image="gameassets/sprMainmenu/27.png"
        url="team/encounters/"
      />
      <Header
        title={L("teams.encounters.title")}
        returnButtonTo="/team/"
        returnButtonTitle={L("teams.return")}
        secretPage={true}
      />
      <div className={styles.box}>
        <label>
          Encounter:{" "}
          <select
            onChange={(event) =>
              navigate(
                getLink(
                  `/team/encounters/${event.target.value == "undefined" ? "" : event.target.value}`,
                ),
              )
            }
            value={String(encounterId)}
          >
            <option value={"undefined"}>
              {L("teams.encounters.noneSelected")}
            </option>
            {ENCOUNTER_LIST.map((encounter) => (
              <option key={encounter.id} value={encounter.id}>
                {encounterPrettyName(encounter.id)}
              </option>
            ))}
          </select>
        </label>
        {encounter ? (
          <>
            <br />
            {encounter.scales
              ? L("teams.encounters.scales", {
                  boss: scalesBossName,
                  levels: String(Math.floor(bonus_levels)),
                })
              : L("teams.encounters.noScaling")}{" "}
            <AiInfo encounter={encounter} />
            {isBattleTower ? (
              <>
                <div className={styles.rowAlign}>
                  {L("teams.encounters.trained")}
                  <input
                    type="range"
                    value={Math.round((overwrittenTrained ?? 0) * 100)}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(event) =>
                      setOverwrittenTrained(
                        Number(event.currentTarget.value) / 100,
                      )
                    }
                  />
                  <input
                    type="number"
                    value={Math.round((overwrittenTrained ?? 0) * 100)}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(event) =>
                      setOverwrittenTrained(
                        Number(event.currentTarget.value) / 100,
                      )
                    }
                  />
                  %
                </div>
                <div>
                  {L("teams.encounters.beastieFilter")}
                  <BeastieSelect
                    beastieId={beastieFilter}
                    setBeastieId={setBeastieFilter}
                    hashName={"Filter"}
                    isSelectable={(beastie) =>
                      encounter.team.some(
                        (encBeastie) => encBeastie.specie == beastie.id,
                      )
                    }
                  />
                </div>
              </>
            ) : undefined}
          </>
        ) : null}
      </div>
      <div className={styles.box}>
        {L("teams.encounters.defeatedBoss")}
        <span className={styles.bosses}>
          {DEFEATABLE_BOSSES.map((bossId, index) => (
            <Fragment key={bossId}>
              {index == 0 ? null : sep}
              <label key={bossId} className="checkboxLabel">
                <input
                  type="checkbox"
                  checked={bossesDefeated[bossId] == true}
                  onChange={(event) =>
                    setBossesDefeated((bosses) => ({
                      ...bosses,
                      [bossId]: event.target.checked,
                    }))
                  }
                />
                {typeof BOSSES_MAP[bossId] == "string"
                  ? L(BOSSES_MAP[bossId])
                  : BOSSES_MAP[bossId](L)}
              </label>
            </Fragment>
          ))}
          {sep}
          <button onClick={() => setBossesDefeated({ redd: true })}>
            {L("teams.encounters.resetBoss")}
          </button>
        </span>
      </div>
      <div className={styles.team}>
        <MoveModalProvider>
          <BeastieRenderProvider>
            {encounter
              ? encounter.team.map((encBeastie, index) => {
                  const fromEncounterId =
                    encBeastie.from_encounter ?? encounter.id;
                  const fromEncounterIndex =
                    encBeastie.from_encounter_index ?? index;
                  const [useEncounterId, useEncounterIndex] =
                    seedOptions &&
                    originSeed[fromEncounterId] &&
                    originSeed[fromEncounterId][fromEncounterIndex]
                      ? originSeed[fromEncounterId][fromEncounterIndex]
                      : [fromEncounterId, fromEncounterIndex];

                  const setSeedOption = seedOptions
                    ? (value: string) => {
                        setOriginSeed((seeds) => {
                          const split = value.length
                            ? value.split("###")
                            : [undefined, undefined];
                          const newId = split[0];
                          const newInd = Number(split[1]);
                          if (seeds[fromEncounterId]) {
                            seeds[fromEncounterId][fromEncounterIndex] = newId
                              ? [newId, newInd]
                              : undefined;
                          }
                          return {
                            [fromEncounterId]: {
                              [fromEncounterIndex]: newId
                                ? [newId, newInd]
                                : undefined,
                            },
                            ...seeds,
                          };
                        });
                      }
                    : undefined;
                  return !isBattleTower ||
                    encBeastie.specie == beastieFilter ? (
                    <EncounterBeastieElem
                      key={index}
                      encounterId={useEncounterId}
                      encounterIndex={useEncounterIndex}
                      fromEncounterId={fromEncounterId}
                      fromEncounterIndex={fromEncounterIndex}
                      encBeastie={encBeastie}
                      encounterData={encounter}
                      bonus_levels={
                        isLevelOverwritten
                          ? levelOverwrite - encBeastie.level
                          : bonus_levels
                      }
                      overwrittenTrained={overwrittenTrained}
                      setSeedOption={setSeedOption}
                    />
                  ) : null;
                })
              : null}
          </BeastieRenderProvider>
        </MoveModalProvider>
      </div>
      <div className={styles.box}>
        <button
          disabled={openInBuilderDisabled}
          onClick={() =>
            openTeamInBuilder(isLevelOverwritten ? levelOverwrite : undefined)
          }
        >
          {L("teams.encounters.openInBuilder")}
        </button>
        {sep}
        <label className="checkboxLabel">
          <input
            type="checkbox"
            onChange={(event) =>
              setIsLevelOverwritten(event.currentTarget.checked)
            }
            checked={isLevelOverwritten}
          />
          {L("teams.encounters.atLevel")}
          <input
            type="number"
            onChange={(event) =>
              setLevelOverwrite(
                Math.max(0, Math.min(100, Number(event.currentTarget.value))),
              )
            }
            min={1}
            max={100}
            value={levelOverwrite || ""}
          />
        </label>
        {sep}
        <label className="checkboxLabel">
          <input
            type="checkbox"
            onChange={(event) => setSeedOptions(event.currentTarget.checked)}
            checked={seedOptions}
          />
          {L("teams.encounters.seedOptions")}
        </label>
      </div>
    </>
  );
}
