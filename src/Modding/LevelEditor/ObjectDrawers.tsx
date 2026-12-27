import { useRef } from "react";
import { Box3, DoubleSide, TextureLoader, Vector3 } from "three";
import { ThreeEvent, useLoader } from "@react-three/fiber";
import { Html } from "@react-three/drei";

import type { GameObject, GameObjectTypes, Model, Vec3Array } from "./types";
import styles from "./LevelEditor.module.css";
import { ModelElem } from "./Models";
import setTextureDefaults from "./defaults";
import SPRITE_INFO_FULL from "../../data/raw/sprite_info_full.json";
import { Sprite } from "../../data/SpriteInfo";
import useLevelEditor, {
  EditorSelectedType,
  EditorViewMode,
} from "./useLevelEditor";
import { DefaultMaterial } from "./MaterialShader";
import SelectedBbox from "./SelectedBbox";

type DrawerProps = {
  object: GameObject;
  position: Vec3Array;
  selected: boolean;
  setSelected: (event: ThreeEvent<MouseEvent>) => void;
};

function CharacterDrawer({
  position,
  sprite,
  index,
  path,
  scale,
  selected,
  setSelected,
}: {
  sprite: string;
  index?: string;
  path?: string;
  scale?: number;
} & DrawerProps) {
  const texture = useLoader(
    TextureLoader,
    path ??
      `${import.meta.env.VITE_DATA_URL}sprites/${sprite}/${index ?? 0}.png`,
  );
  setTextureDefaults(texture);

  const sprite_data = SPRITE_INFO_FULL[
    sprite as keyof typeof SPRITE_INFO_FULL
  ] as Sprite;
  const bbox =
    sprite == "sprChar"
      ? { x: 0, y: 0, width: 249, height: 418 }
      : (sprite_data.bboxes[(index ?? 0) as number] ?? sprite_data.bbox);

  return (
    <>
      <mesh
        onClick={setSelected}
        position={[
          position[0],
          position[1],
          position[2] + (sprite_data.height / 4) * (scale ?? 1),
        ]}
        rotation={[Math.PI / 2, Math.PI, 0]}
        castShadow
        receiveShadow
      >
        <planeGeometry
          args={[
            (sprite_data.width / 2) * (scale ?? 1),
            (sprite_data.height / 2) * (scale ?? 1),
          ]}
        />
        <DefaultMaterial
          map={texture}
          side={DoubleSide}
          alphaTest={0.2}
          transparent
        />
      </mesh>
      {selected && (
        <SelectedBbox
          bbox={
            new Box3(
              new Vector3(
                position[0] - bbox.width / 4,
                position[1],
                position[2],
              ),
              new Vector3(
                position[0] + bbox.width / 4,
                position[1],
                position[2] + bbox.height / 2,
              ),
            )
          }
          position={[0, 0, 0]}
          rotation={[0, 0, 0, "XYZ"]}
          scale={[1, 1, 1]}
        />
      )}
    </>
  );
}

function ModelDrawer({
  object,
  model,
  palettes,
  position,
  selected,
  setSelected,
}: { model: Model; palettes?: number } & DrawerProps) {
  model.x = model.x ?? -position[0];
  model.y = model.y ?? position[1];
  model.z = model.z ?? position[2];
  if (palettes) {
    model.palettes = {
      _: "class_palette_array",
      array: [...new Array(palettes)].map(
        (_, index) => object["palette_" + (index + 1)],
      ),
    };
  }
  return (
    <ModelElem
      model={model}
      useFloorPos={false}
      selected={selected}
      onClick={setSelected}
    />
  );
}

function TextDrawer({ position, object, selected, setSelected }: DrawerProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { viewMode } = useLevelEditor();

  if (viewMode == EditorViewMode.Visible) {
    return null;
  }

  return (
    <>
      <Html ref={ref} position={position} className={styles.label}>
        {object.name && object.name != object.name ? (
          <>
            {object.name} - {object.name}
          </>
        ) : (
          object.object
        )}
      </Html>
      <mesh
        position={[position[0], position[1], position[2] + 24]}
        onClick={setSelected}
        onPointerEnter={() => ref.current?.classList.add(styles.labelVisible)}
        onPointerLeave={() =>
          ref.current?.classList.remove(styles.labelVisible)
        }
        receiveShadow
      >
        <sphereGeometry args={[24]} />
        <meshBasicMaterial color={selected ? "orange" : "red"} />
      </mesh>
    </>
  );
}

const OBJECT_DRAWER_MAP: Record<
  GameObjectTypes,
  ((props: DrawerProps) => React.ReactNode) | undefined
> = {
  // MARK: Characters
  objPlayer: (props) => (
    <CharacterDrawer {...props} path="/level_editor/Ace.png" sprite="sprChar" />
  ),
  objRiley: (props) => <CharacterDrawer {...props} sprite="sprRiley" />,
  objRedd: (props) => <CharacterDrawer {...props} sprite="sprRedd" />,
  objRiven: (props) => <CharacterDrawer {...props} sprite="sprRiven" />,
  objDad: (props) => <CharacterDrawer {...props} sprite="sprDad" />,
  objKaz: (props) => <CharacterDrawer {...props} sprite="sprKaz" />,
  objKing: (props) => <CharacterDrawer {...props} sprite="sprKing" />,
  objMask: (props) => <CharacterDrawer {...props} sprite="sprMask" />,
  objResearcher: (props) => (
    <CharacterDrawer {...props} sprite="sprResearcher" />
  ),
  objScience: (props) => <CharacterDrawer {...props} sprite="sprScienceboss" />,
  objCraig: (props) => <CharacterDrawer {...props} sprite="sprCraig" />,
  objCeleb: (props) => <CharacterDrawer {...props} sprite="sprCeleb" />,
  objCycle: (props) => <CharacterDrawer {...props} sprite="sprCycle" />,
  objValerie: (props) => <CharacterDrawer {...props} sprite="sprValerie" />,
  objPirate: (props) => <CharacterDrawer {...props} sprite="sprCaptain" />,
  objWarrior: (props) => <CharacterDrawer {...props} sprite="sprFighter" />,
  objStreamer: (props) => <CharacterDrawer {...props} sprite="sprStreamer" />,
  objHeadmaster: (props) => (
    <CharacterDrawer {...props} sprite="sprHeadmaster" />
  ),
  objRacer: (props) => <CharacterDrawer {...props} sprite="sprBarnes" />,
  // Not Significant
  objJay: (props) => <CharacterDrawer {...props} sprite="sprJay" />,
  objCarlos: (props) => <CharacterDrawer {...props} sprite="sprCarlos" />,
  objJavier: (props) => <CharacterDrawer {...props} sprite="sprJavier" />,
  objNatalia: (props) => <CharacterDrawer {...props} sprite="sprNatalia" />,
  objAutumn: (props) => <CharacterDrawer {...props} sprite="sprAutumn" />,
  objTrent: (props) => <CharacterDrawer {...props} sprite="sprTrent" />,
  objBored1: (props) => <CharacterDrawer {...props} sprite="sprBored1" />,
  objBored2: (props) => <CharacterDrawer {...props} sprite="sprBored2" />,
  objBored3: (props) => <CharacterDrawer {...props} sprite="sprBored3" />,
  objGfxtee: (props) => <CharacterDrawer {...props} sprite="sprGfxtee" />,
  objHatlady: (props) => <CharacterDrawer {...props} sprite="sprHatlady" />,
  objHatguy: (props) => <CharacterDrawer {...props} sprite="sprHatguy" />,
  objSteven: (props) => <CharacterDrawer {...props} sprite="sprSteven" />,
  objAnnabel: (props) => <CharacterDrawer {...props} sprite="sprAnnabel" />,
  objJackie: (props) => <CharacterDrawer {...props} sprite="sprJackie" />,
  objDaniel: (props) => <CharacterDrawer {...props} sprite="sprDaniel" />,
  objSimge: (props) => <CharacterDrawer {...props} sprite="sprNPC12" />,
  objBallman: (props) => <CharacterDrawer {...props} sprite="sprBallman" />,
  objIcecream: (props) => (
    <CharacterDrawer {...props} sprite="sprIcecreamguy" />
  ),
  objHiker: (props) => <CharacterDrawer {...props} sprite="sprJasperhiker" />,
  objLisa: (props) => <CharacterDrawer {...props} sprite="sprNPC06" />,
  objBrodie: (props) => <CharacterDrawer {...props} sprite="sprNPC40" />,
  objLena: (props) => <CharacterDrawer {...props} sprite="sprLena" />,
  objTianyi: (props) => <CharacterDrawer {...props} sprite="sprNPC31" />,
  objMiranda: (props) => <CharacterDrawer {...props} sprite="sprMiranda" />,
  objWeaver: (props) => <CharacterDrawer {...props} sprite="sprWeaver" />,
  objMerrick: (props) => <CharacterDrawer {...props} sprite="sprNPC19" />,
  objFarzaneh: (props) => <CharacterDrawer {...props} sprite="sprNPC18" />,
  objBouncer: (props) => <CharacterDrawer {...props} sprite="sprBouncer" />,
  objKisy: (props) => <CharacterDrawer {...props} sprite="sprNPC02" />,
  objOleh: (props) => <CharacterDrawer {...props} sprite="sprNPC11" />,
  objIsabelle: (props) => <CharacterDrawer {...props} sprite="sprNPC01" />,
  objLucille: (props) => <CharacterDrawer {...props} sprite="sprNPC22" />,
  objFabio: (props) => <CharacterDrawer {...props} sprite="sprNPCb02" />,
  objGaia: (props) => <CharacterDrawer {...props} sprite="sprNPCb01" />,
  objGenesa: (props) => <CharacterDrawer {...props} sprite="sprNPCb04" />,
  objClemens: (props) => <CharacterDrawer {...props} sprite="sprNPCb05" />,
  objNaveen: (props) => <CharacterDrawer {...props} sprite="sprNPC23" />,
  objRahma: (props) => <CharacterDrawer {...props} sprite="sprNPC27" />,
  objKaan: (props) => <CharacterDrawer {...props} sprite="sprNPC04" />,
  objAnton: (props) => <CharacterDrawer {...props} sprite="sprNPC05" />,
  objPaula: (props) => <CharacterDrawer {...props} sprite="sprNPC28" />,
  objTomislav: (props) => <CharacterDrawer {...props} sprite="sprNPC32" />,
  objMod: (props) => <CharacterDrawer {...props} sprite="sprNPC10" />,
  objOdina: (props) => <CharacterDrawer {...props} sprite="sprNPC26" />,
  objKarma: (props) => <CharacterDrawer {...props} sprite="sprKarma" />,
  objVilma: (props) => <CharacterDrawer {...props} sprite="sprNPC33" />,
  objIzuchukwu: (props) => <CharacterDrawer {...props} sprite="sprNPC30" />,
  objCynthia: (props) => <CharacterDrawer {...props} sprite="sprAndrea" />,
  objBeatrice: (props) => <CharacterDrawer {...props} sprite="sprBeatrice" />,
  objLillian: (props) => <CharacterDrawer {...props} sprite="sprLillian" />,
  objLeagueman: (props) => <CharacterDrawer {...props} sprite="sprLeagueman" />,
  objRaymond: (props) => <CharacterDrawer {...props} sprite="sprRaymond" />,
  objYamileidys: (props) => <CharacterDrawer {...props} sprite="sprNPC29" />,
  objBee: (props) => <CharacterDrawer {...props} sprite="sprBee" />,
  objHSmate: (props) => <CharacterDrawer {...props} sprite="sprHSmate" />,
  objHSgirl: (props) => <CharacterDrawer {...props} sprite="sprHSgal" />,
  objHShero: (props) => <CharacterDrawer {...props} sprite="sprHShero" />,
  objMagdalena: (props) => <CharacterDrawer {...props} sprite="sprNPC38" />,
  objPreston: (props) => <CharacterDrawer {...props} sprite="sprPreston" />,
  objHena: (props) => <CharacterDrawer {...props} sprite="sprNPC21" />,
  objIndie: (props) => <CharacterDrawer {...props} sprite="sprIndie" />,
  objZara: (props) => <CharacterDrawer {...props} sprite="sprNPC16" />,
  objRuben: (props) => <CharacterDrawer {...props} sprite="sprNPC17" />,
  objYoandy: (props) => <CharacterDrawer {...props} sprite="sprNPC14" />,
  objKatya: (props) => <CharacterDrawer {...props} sprite="sprNPC03" />,
  objLogan: (props) => <CharacterDrawer {...props} sprite="sprLogan" />,
  objVuk: (props) => <CharacterDrawer {...props} sprite="sprNPC20" />,
  objPirate_1: (props) => <CharacterDrawer {...props} sprite="sprPirate1" />,
  objPirate_2: (props) => <CharacterDrawer {...props} sprite="sprPirate2" />,
  objEtienne: (props) => <CharacterDrawer {...props} sprite="sprNPC25" />,
  objBoreal: (props) => <CharacterDrawer {...props} sprite="sprBoreal" />,
  objTrizah: (props) => <CharacterDrawer {...props} sprite="sprNPCb03" />,
  objRufus: (props) => <CharacterDrawer {...props} sprite="sprRufus" />,
  objWitchinstructor: (props) => (
    <CharacterDrawer {...props} sprite="sprInstructor" />
  ),
  objKids: (props) => <CharacterDrawer {...props} sprite="sprKids" />,
  objAthan: (props) => <CharacterDrawer {...props} sprite="sprNPC08" />,
  objJiyun: (props) => <CharacterDrawer {...props} sprite="sprNPC09" />,
  objDiana: (props) => <CharacterDrawer {...props} sprite="sprNPC24" />,
  objJini: (props) => <CharacterDrawer {...props} sprite="sprNPC39" />,
  objJesse: (props) => <CharacterDrawer {...props} sprite="sprJesse" />,
  objFanspike: (props) => <CharacterDrawer {...props} sprite="sprFanspike" />,
  objFanbro: (props) => <CharacterDrawer {...props} sprite="sprFanbro" />,
  objFankid: (props) => <CharacterDrawer {...props} sprite="sprFankid" />,
  objRex: (props) => <CharacterDrawer {...props} sprite="sprRex" />,
  objMartin: (props) => <CharacterDrawer {...props} sprite="sprMartin" />,
  objConstructionguy: (props) => (
    <CharacterDrawer {...props} sprite="sprConstructionguy" />
  ),
  objRubberfamrer: (props) => <CharacterDrawer {...props} sprite="sprNPC07" />,
  objUnderConstruction: (props) => (
    <CharacterDrawer {...props} sprite="sprNPCUC" />
  ),
  objWessel: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb1" />,
  objEstefania: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb2" />,
  objYolla: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb3" />,
  objTetyana: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb4" />,
  objYeisy: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb5" />,
  objIngars: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb6" />,
  objMuran: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb7" />,
  objBurbkid3: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb8" />,
  objBurbkid2: (props) => <CharacterDrawer {...props} sprite="sprNPC_burb9" />,
  objBurbkid: (props) => <CharacterDrawer {...props} sprite="sprNPC15" />,
  objYsabella: (props) => <CharacterDrawer {...props} sprite="sprNPC36" />,
  // MARK: Models
  objGift: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "gift",
      }}
      palettes={2}
      {...props}
    />
  ),
  objRailwall: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "traincross_down",
        z_angle: props.object.angle,
      }}
      palettes={1}
      {...props}
    />
  ),
  objVending: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: props.object.faded
          ? "vending_machine_old"
          : "vending_machine",
        z_angle: 90 + ((props.object.angle ?? 0) as number),
      }}
      {...props}
    />
  ),
  objBallshrooms: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "shroom_cluster",
      }}
      {...props}
    />
  ),
  objRailswitch: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "rail_lever_up",
      }}
      palettes={1}
      {...props}
    />
  ),
  objCamp: (props) =>
    (props.object.model_keep ?? true) ? (
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: "reserve_camp_young",
        }}
        palettes={3}
        {...props}
      />
    ) : (
      <TextDrawer {...props} />
    ),
  objMolehill: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "molehill",
        palettes: {
          _: "class_palette_array",
          array: [
            {
              _: "class_palette_reference",
              base_index: 0,
              channel_index: 1,
              texture_index: 1,
            },
          ],
        },
      }}
      {...props}
    />
  ),
  objRope: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "rope_down",
        x: props.object.x ?? 0,
        y: props.object.y ?? 0,
        z_angle: props.object.angle,
      }}
      palettes={2}
      {...props}
    />
  ),
  objBalldispenser: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "ball_dispenser_2",
      }}
      {...props}
    />
  ),
  objAcademygate: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "academy_gate",
        x: 1982.5,
        y: 1992,
      }}
      {...props}
    />
  ),
  objBouncy: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "bouncy",
        z: props.object.wall
          ? props.position[2] + (props.object.z_up ?? 100)
          : undefined,
        y_angle: props.object.wall ? -90 : 0,
        z_angle: props.object.wall ? props.object.angle : 0,
        palettes: {
          _: "class_palette_array",
          array: [
            props.object.palette_3,
            props.object.palette_2,
            props.object.palette_1,
          ],
        },
      }}
      {...props}
    />
  ),
  objTrashbin: (props) => {
    const { levelData } = useLevelEditor();
    return (
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: levelData.name?.includes("park")
            ? "city_trashcan_b"
            : "city_trashcan_a",
          z_angle: props.object.angle,
          palettes: {
            _: "class_palette_array",
            array: [
              {
                _: "class_palette_reference",
                base_index: 4,
                channel_index: 4,
              },
            ],
          },
        }}
        palettes={4}
        {...props}
      />
    );
  },
  objBooster: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "booster",
        z_angle: props.object.angle + 180,
      }}
      palettes={4}
      {...props}
    />
  ),
  objAd: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "billboard",
        z:
          props.position[2] +
          (props.object.z ?? 0) +
          (props.object.z_up ?? 500),
        u_scale: props.object.scale,
        z_angle: props.object.angle,
      }}
      palettes={4}
      {...props}
    />
  ),
  objSpinner: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: !props.object.mode
          ? "spinner"
          : props.object.mode == 1
            ? "spinwall"
            : props.object.wall_platform
              ? "spinwall_tall_platform"
              : "spinwall_tall",
        z_angle: props.object.start_angle ?? 0,
      }}
      palettes={4}
      {...props}
    />
  ),
  objSeesaw: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "seesaw_flat",
        z_angle: props.object.angle ?? 0,
      }}
      palettes={4}
      {...props}
    />
  ),
  objSpringride: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "spring_rider_neutral",
        z_angle: props.object.angle ?? 0,
      }}
      palettes={4}
      {...props}
    />
  ),
  objMerrygo: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "merry_go_round",
        z_angle: props.object.angle ?? 0,
      }}
      palettes={4}
      {...props}
    />
  ),
  objWebnet: (props) => (
    <>
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: "webbounce_net_rope",
          z_angle: props.object.angle ?? 0,
        }}
        palettes={4}
        {...props}
      />
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: "webbounce_net",
          z_angle: props.object.angle ?? 0,
        }}
        palettes={4}
        {...props}
      />
    </>
  ),
  objConstructionswitch: (props) => (
    <>
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: "crane_switch_hand",
          z_angle: props.object.start_angle ?? 0,
          y_angle: -45 * (props.object.flip ? -1 : 1),
        }}
        palettes={4}
        {...props}
      />
      <ModelDrawer
        model={{
          _: "class_model",
          model_filename: "crane_switch_body",
        }}
        palettes={4}
        {...props}
      />
    </>
  ),
  objCranebeam: (props) => (
    <ModelDrawer
      model={{
        _: "class_model",
        model_filename: "beam_suspended",
        z_angle: props.object.start_angle ?? 0,
      }}
      palettes={4}
      {...props}
    />
  ),
  // MARK: Sprites
  objBeachedTurtle: (props) =>
    [...new Array(8)].map((_, index) => (
      <CharacterDrawer
        key={index}
        sprite="sprGiantTurtleHead"
        index={String(index)}
        {...props}
        position={[
          props.position[0],
          props.position[1] - 20 - index * 10,
          props.position[2],
        ]}
        scale={2}
      />
    )),
  objThrowable_ball: (props) => (
    <CharacterDrawer
      sprite={"sprBall"}
      index={props.object.natural ? "2" : "0"}
      scale={1 / 3}
      {...props}
    />
  ),
  // MARK: Beasties
  objKorwin: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Korwin.png"
      sprite="sprDog"
      scale={1 / 2}
    />
  ),
  objSecretYeti: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Mascurry.png"
      sprite="sprCheerleadermon"
    />
  ),
  objSecretReserve: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Duggout.png"
      sprite="sprBestiemon"
    />
  ),
  objTrainboss: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Maraptor.png"
      sprite="sprMagpiemon"
    />
  ),
  objSunkenboss: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Diabloceras.png"
      sprite="sprRainbowmon"
    />
  ),
  objMangroveboss: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Pladion.png"
      sprite="sprPlatypus"
    />
  ),
  objShroomgod: (props) => (
    <CharacterDrawer
      {...props}
      path="/level_editor/Shloom.png"
      sprite="sprShroommon"
    />
  ),
  // MARK: Position / Range
  objCameralook: undefined,
  objGymdoor: undefined,
  objRailhouse: undefined,
  objBallcenter: undefined,
  objBoathouse: undefined,
  objPier_land: undefined,
  objNode: undefined,
  objSit: undefined,
  objRoamerPOI: undefined,
  objGameplay: undefined,
  objAudioPlayer: undefined,
  objSpawner: undefined,
  objBossElevator: undefined,
  objBossroom: undefined,
  objLockerroom: undefined,
  objToilet: undefined,
  objIngredientCollect: undefined,
  objClothesShop: undefined,
  objDiner: undefined,
  objInteractable: undefined,
  objCity: undefined,
  objLeafs: undefined,
  objRubberplaque: undefined,
  objEvolveshroom: undefined,
  objAcademymarker: undefined,
  objClub: undefined,
  objOcean: undefined,
  objPier_sea: undefined,
  objGameplay_turtle: undefined,
  objAcademyroom: undefined,
  objRain: undefined,
  objLeagueTower: undefined,
  objMall: undefined,
  objFlycars: undefined,
  objZipstation: undefined,
  objStadiumMusic: undefined,
  objEvolvetrickies: undefined,
  objWindvolume: undefined,
  objDeathplane: undefined,
  objAcademyRoomModel: undefined,
  objHiddenObject: undefined,
  objApocalypse: undefined,
  objStadiumTrailer: undefined,
  objStadiumCredits: undefined,
  objSunkenplaque: undefined,
  objSunkenlock: undefined,
  objReserveplaque: undefined,
  objTutorialtext: undefined,
  objHometownBedroom: undefined,
  objWardrobe: undefined,
  objBedrest: undefined,
  objHomeotwnNorthGuard: undefined,
  objTutorial: undefined,
  objStarters: undefined,
  objTVprop: undefined,
  objNetroom: undefined,
  objTitle: undefined,
  objPickupgame: undefined,
  objPhonequest: undefined,
  objDripDump: undefined,
  objZipline: undefined,
  objOverMatch: undefined,
};

export default function ObjectDrawers() {
  const { levelData, getFloorPos, isSelected, setSelected } = useLevelEditor();
  return levelData.objects_array?.map((object, index) => {
    const Component =
      OBJECT_DRAWER_MAP[object.object ?? "objNode"] ?? TextDrawer;
    const position: Vec3Array = [
      -(object.x ?? 0),
      object.y ?? 0,
      getFloorPos(object.x ?? 0, object.y ?? 0) + (object.z ?? 0),
    ];
    return (
      <Component
        key={index}
        object={object}
        position={position}
        selected={isSelected(EditorSelectedType.Object, index)}
        setSelected={(event) => {
          setSelected(EditorSelectedType.Object, index);
          event.stopPropagation();
        }}
      />
    );
  });
}
