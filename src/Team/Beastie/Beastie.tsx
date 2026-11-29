import styles from "./Beastie.module.css";
import BEASTIE_DATA from "../../data/BeastieData";
import VIBES from "../../data/raw/vibes.json";
import { BeastieImage } from "../../shared/beastieRender/BeastieImage";
import { TeamBeastie } from "../Types";
import StatDistribution from "./StatDistribution";
import TextTag from "../../shared/TextTag";
import abilities from "../../data/abilities";
import MOVE_DIC from "../../data/MoveData";
import { Link } from "react-router-dom";
import useLocalization from "../../localization/useLocalization";
import parseDate from "../../utils/gmdate";
import MoveViewMini from "../../shared/MoveViewMini";

const altMap: { [key: number]: "colors" | "shiny" | "colors2" } = {
  0: "colors",
  1: "shiny",
  2: "colors2",
};

const altSearchMap: { [key: number]: string } = {
  0: "color",
  1: "raremorph",
  2: "alt",
};

export default function Beastie({
  teamBeastie,
  levelOverwrite,
  maxCoaching,
  noMoveWarning,
  moveMap,
}: {
  teamBeastie: TeamBeastie;
  levelOverwrite?: number;
  maxCoaching?: boolean;
  noMoveWarning?: boolean;
  moveMap?: Record<string, string>;
}) {
  const { L, getLink, currentLanguage } = useLocalization();

  const beastiedata = BEASTIE_DATA.get(teamBeastie.specie);
  if (!beastiedata) {
    return (
      <div className={styles.invalidBeastie}>
        {L("teams.beastie.unknown")}
        <br />
        {teamBeastie.specie}
      </div>
    );
  }

  const searchParam = altSearchMap[Math.floor(teamBeastie.color[0])] ?? "color";

  const beastieColors = teamBeastie.color.map(
    (value) => value - Math.floor(value),
  );

  const level =
    levelOverwrite ??
    Math.min(
      100,
      Math.floor(Math.cbrt(Math.ceil(teamBeastie.xp / beastiedata.growth))),
    );
  const level_exp = Math.floor(level ** 3 * beastiedata.growth);
  const next_level_exp = Math.floor((level + 1) ** 3 * beastiedata.growth);

  const ability =
    abilities[
      beastiedata.ability[
        teamBeastie.ability_index % beastiedata.ability.length
      ]
    ];

  const beastieName = L(beastiedata.name);

  const datetime_formatter = new Intl.DateTimeFormat(
    navigator.language.startsWith(currentLanguage)
      ? undefined
      : currentLanguage,
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );

  return (
    <div className={styles.beastie}>
      <div className={styles.row}>
        <div className={styles.column}>
          <span
            className={styles.name}
            title={L("teams.beastie.extra", {
              vibe: L(VIBES[teamBeastie.vibe] ?? "???"),
              size: String(Math.round(teamBeastie.scale * 10000) / 100),
              scale: String(
                Math.round(
                  (beastiedata.scale[0] +
                    (beastiedata.scale[1] - beastiedata.scale[0]) *
                      teamBeastie.scale) *
                    1000,
                ) / 1000,
              ),
              date: datetime_formatter.format(parseDate(teamBeastie.date)),
            })}
          >
            {teamBeastie.name || beastieName}
            {teamBeastie.number.length ? (
              <span className={styles.number}>#{teamBeastie.number}</span>
            ) : null}
            <span
              title={
                levelOverwrite
                  ? ""
                  : level >= 100
                    ? L("teams.beastie.maxLevel")
                    : L("teams.beastie.expToNext", {
                        num: String(teamBeastie.xp - level_exp),
                        max: String(next_level_exp - level_exp),
                        left: String(next_level_exp - teamBeastie.xp),
                      })
              }
              className={
                levelOverwrite ? styles.levelOverwritten : styles.levelText
              }
            >
              {L("teams.beastie.lvl", { level: String(level) })}
            </span>
          </span>
          {teamBeastie.name && beastieName != teamBeastie.name ? (
            <span className={styles.graytext}>
              {L("teams.beastie.species", { species: beastieName })}
            </span>
          ) : null}
          <Link
            to={getLink(
              `/beastiepedia/${beastieName}?${searchParam}=${beastieColors.join(",")}`,
            )}
            title={L("teams.beastie.openWithColors", { beastie: beastieName })}
          >
            <BeastieImage
              key={teamBeastie.specie}
              defaultUrl={`/icons/${L(beastiedata.name, undefined, true)}.png`}
              beastie={{
                id: beastiedata.id,
                colors: beastieColors,
                colorAlt: altMap[Math.floor(teamBeastie.color[0])],
                sprAlt: teamBeastie.spr_index,
              }}
              className={styles.beastieImg}
            />
          </Link>
        </div>
        <div className={styles.column}>
          <StatDistribution
            teamBeastie={teamBeastie}
            beastiedata={beastiedata}
            level={level}
            maxCoaching={maxCoaching}
          />
          <div className={styles.column}>
            <span className={styles.graytext}>{L(ability.name)}</span>
            <TextTag>{L(ability.desc).replace(/\|/, "")}</TextTag>
          </div>
        </div>
      </div>
      <div className={styles.moverow}>
        {teamBeastie.attklist.map((moveId, index) => (
          <MoveViewMini
            key={moveId + index}
            move={MOVE_DIC[moveMap ? moveMap[moveId] : moveId] ?? moveId}
            impossible={
              !noMoveWarning && !beastiedata.attklist.includes(moveId)
            }
          />
        ))}
      </div>
    </div>
  );
}
