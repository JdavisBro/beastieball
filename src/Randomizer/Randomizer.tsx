import { useState } from "react";
import { Link } from "react-router-dom";
import useLocalization from "../localization/useLocalization";
import Header from "../shared/Header";
import Randomize, { seedFromString, seedToString } from "../utils/Randomizer";
import BEASTIE_DATA, { BeastieType } from "../data/BeastieData";
import InfoBox from "../shared/InfoBox";
import ENCOUNTER_DATA from "../data/EncounterData";
import EncounterBeastieElem from "../Team/Encounters/EncounterBeastieElem";
import BeastieRenderProvider from "../shared/beastieRender/BeastieRenderProvider";
import MOVE_DIC, { Move } from "../data/MoveData";
import InfoTabberHeader from "../shared/InfoTabber";
import MoveModalProvider from "../shared/MoveModalProvider";
import MoveViewMini from "../shared/MoveViewMini";
import styles from "./Randomizer.module.css";
import OpenGraph from "../shared/OpenGraph";
import MOVE_FULL_ORDER from "./move_order.json";

enum RandomizerMode {
  Regular,
  Chaos,
  Clown,
}

const BEASTIES_NUMBER_SORTED = [...BEASTIE_DATA.values()].sort(
  (a, b) => a.order - b.order,
);

const BEASTIES_ID_SORTED = BEASTIES_NUMBER_SORTED.map((beastie) => beastie.id)
  .sort()
  .map((beastieId) => BEASTIE_DATA.get(beastieId) as BeastieType);

const BEASTIE_TO_INDEX = Object.fromEntries(
  BEASTIES_ID_SORTED.map((beastie, index) => [beastie.id, index]),
);

function getBeastieMap(random: Randomize): BeastieType[] {
  const order = Array.from(BEASTIES_ID_SORTED);
  random.shuffle(order);
  return order;
}

const MOVE_EXCLUDED = [
  "chance",
  "volley",
  "move",
  "tagout",
  "xtra",
  "defense",
  "???",
  "meter",
  "doubleblock",
];

const MOVES = MOVE_FULL_ORDER.filter(
  (move) => !MOVE_EXCLUDED.includes(move),
).map((moveId) => MOVE_DIC[moveId]);

const MOVE_ATTACKS = MOVES.filter((move) => move.type % 10 < 3);
const MOVE_SUPPORT = MOVES.filter((move) => move.type % 10 >= 3);

const MOVE_TO_INDEX = Object.fromEntries(
  MOVES.map((move, index) => [move.id, index]),
);

function getMoveMap(random: Randomize): Move[] | undefined {
  const attacks = Array.from(MOVE_ATTACKS);
  const supports = Array.from(MOVE_SUPPORT);
  random.shuffle(attacks);
  random.shuffle(supports);

  const new_moves: Move[] = [];
  let a_i = 0;
  let s_i = 0;
  for (const move of MOVES) {
    if (move.type % 10 < 3) {
      if (move.id == "3actions") console.log(attacks[a_i], a_i);
      new_moves.push(attacks[a_i]);
      a_i += 1;
    } else {
      new_moves.push(supports[s_i]);
      s_i += 1;
    }
  }

  return new_moves;
}

function encounterSeed(name: string, index: number) {
  let hashCode = 0;
  for (let i = 0; i < name.length; i++) {
    hashCode += name.charCodeAt(i);
    hashCode *= 691;
    hashCode = hashCode % 4294967296;
  }
  return index + hashCode;
}

function BeastieDisplay({ beastie }: { beastie: BeastieType }) {
  const { L } = useLocalization();

  return (
    <>
      <Link
        to={`/beastiepedia/${L(beastie.name)}`}
        className={styles.beastieLink}
      >
        <img
          src={`/icons/${L(beastie.name, undefined, true)}.png`}
          className={styles.beastieImg}
        />
        {L(beastie.name)}
      </Link>
    </>
  );
}

export default function Randomizer() {
  const { L } = useLocalization();

  const [randomizerMode, setRandomizerMode] = useState(RandomizerMode.Chaos);
  const [seed, setSeed] = useState("B4LL");
  const seedNumber = seedFromString(seed);

  const starters = ENCOUNTER_DATA.starter;
  const random = new Randomize(seedNumber);
  const beastie_map = getBeastieMap(random);
  const move_map =
    randomizerMode == RandomizerMode.Clown ? getMoveMap(random) : undefined;
  const move_map_obj = move_map
    ? Object.fromEntries(
        MOVES.map((move, index) => [move.id, move_map[index].id]),
      )
    : undefined;

  const MOVES_SORTED = Array.from(MOVES).sort(
    (move1, move2) =>
      move1.type - move2.type ||
      move2.pow - move1.pow ||
      L(move1.name).localeCompare(L(move2.name)),
  );

  const [tab, setTab] = useState(0);

  return (
    <>
      <OpenGraph
        title={L("common.title", {
          page: L("randomizer.title"),
        })}
        description={L("randomizer.description")}
        image="gameassets/sprMainmenu/29.png"
        url="randomizer/"
      />
      <Header title={L("randomizer.title")} returnButtonTo="/#more" />
      <BeastieRenderProvider>
        <MoveModalProvider>
          <br />
          <InfoBox header="Input">
            <label>
              {L("randomizer.seedLabel")}
              <input
                type="text"
                value={seedToString(seedNumber)}
                /* prettier-ignore */
                onChange={(event) => setSeed(seedToString(Math.min(4294967296, seedFromString(event.currentTarget.value))))}
              />
            </label>
            {L("randomizer.sep")}
            <label>
              {L("randomizer.mode.label")}
              <select
                value={randomizerMode}
                onChange={(event) =>
                  setRandomizerMode(Number(event.currentTarget.value))
                }
              >
                <option value={RandomizerMode.Regular} disabled>
                  {L("randomizer.mode.regular")}
                </option>
                <option value={RandomizerMode.Chaos}>
                  {L("randomizer.mode.chaos")}
                </option>
                <option value={RandomizerMode.Clown}>
                  {L("randomizer.mode.clown")}
                </option>
              </select>
            </label>
          </InfoBox>
          <div className={styles.teamContainer}>
            {starters.team.map((encBeastie, index) => {
              const randomizer = new Randomize(random.i);
              if (index > 0)
                randomizer.randomizer_seed(
                  encounterSeed(starters.id, index),
                  seedNumber,
                );
              return (
                <EncounterBeastieElem
                  key={`${seed}-${index}-${index == 0 ? randomizerMode : ""}`}
                  encounterId={starters.id}
                  encounterIndex={index}
                  fromEncounterId={starters.id}
                  fromEncounterIndex={index}
                  encBeastie={encBeastie}
                  encounterData={starters}
                  bonus_levels={0}
                  random={randomizer}
                  forceBeastieId={
                    beastie_map[BEASTIE_TO_INDEX[encBeastie.specie]].id
                  }
                  moveMap={move_map_obj}
                />
              );
            })}
          </div>
          <br />
          <InfoTabberHeader
            tab={move_map ? tab : 0}
            setTab={setTab}
            tabs={move_map ? ["Beasties", "Plays"] : ["Beasties"]}
          />
          <div className="infoBoxContent">
            <div className={styles.swapTable}>
              {tab == 0 || !move_map ? (
                <table>
                  <tbody>
                    <tr>
                      <th>{L("randomizer.beastie")}</th>
                      <th></th>
                      <th>{L("randomizer.replacement")}</th>
                    </tr>
                    {BEASTIES_NUMBER_SORTED.map((beastie) => (
                      <tr key={beastie.id}>
                        <td>
                          <BeastieDisplay beastie={beastie} />
                        </td>
                        <td>-{">"}</td>
                        <td>
                          <BeastieDisplay
                            beastie={beastie_map[BEASTIE_TO_INDEX[beastie.id]]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table>
                  <tbody>
                    <tr>
                      <th>{L("randomizer.play")}</th>
                      <th></th>
                      <th>{L("randomizer.replacement")}</th>
                    </tr>
                    {MOVES_SORTED.map((move) => (
                      <tr key={move.id}>
                        <td>
                          <MoveViewMini move={move} />
                        </td>
                        <td>-{">"}</td>
                        <td>
                          <MoveViewMini
                            move={move_map[MOVE_TO_INDEX[move.id]]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </MoveModalProvider>
      </BeastieRenderProvider>
    </>
  );
}
