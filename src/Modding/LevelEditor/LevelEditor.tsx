import { Link, useNavigate, useParams } from "react-router-dom";
import {
  PropsWithChildren,
  RefObject,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DirectionalLight,
  Euler,
  Mesh,
  Object3D,
  Raycaster,
  Vector3,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { Html, useProgress } from "@react-three/drei";
import { ErrorBoundary } from "react-error-boundary";
import { useLocalStorage } from "usehooks-ts";

import { LevelData } from "./types";
import ShapeGroups, { createShapeGeometry, LevelFloor } from "./ShapeGroup";
import { Models } from "./Models";
import ObjectDrawers from "./ObjectDrawers";
import styles from "./LevelEditor.module.css";
import useLevelEditor, {
  EditorSelected,
  EditorSelectedType,
  EditorViewMode,
  LevelEditorContext,
  LevelEditorContextType,
} from "./useLevelEditor";
import Header from "../../shared/Header";
import OpenGraph from "../../shared/OpenGraph";
import WORLD_DATA, { LevelStump } from "../../data/WorldData";
import Portals from "./Portals";
import useLocalization from "../../localization/useLocalization.ts";
import SelectedPane from "./SelectedPane.tsx";

const AREA_ID_DIRS = [
  "etc/",
  "demo/",
  "area01/",
  "area02/",
  "area03/",
  "area04/",
  "area04/",
  "",
  "area04/",
  "",
  "area04/",
];

const ELEPHANT_CIRCULAR = "__Elephant_Circular_Ref__";

const IGNORED_KEYS = [
  "_",
  "__Elephant_Constructor__",
  "__Elephant_Schema_Version__",
];

function ParseLevelData(
  levelData: Record<string, unknown> | unknown[],
  circular_refs: unknown[],
) {
  if (!Array.isArray(levelData) && ELEPHANT_CIRCULAR in levelData) {
    if (typeof levelData[ELEPHANT_CIRCULAR] != "number")
      console.log("NON NUMBER CIRCULAR REFERENCE");
    return circular_refs[(levelData[ELEPHANT_CIRCULAR] as number) + 1];
  }
  circular_refs.push(levelData);

  const keys = Object.keys(levelData as object);
  if (!Array.isArray(levelData)) keys.sort();
  for (const key of keys) {
    if (IGNORED_KEYS.includes(key)) continue;
    const value = Array.isArray(levelData)
      ? levelData[Number(key)]
      : levelData[key];
    if (Array.isArray(value) || (typeof value == "object" && value)) {
      const data = ParseLevelData(
        value as Record<string, unknown> | unknown[],
        circular_refs,
      );
      if (Array.isArray(levelData)) levelData[Number(key)] = data;
      else levelData[key] = data;
    }
  }
  return levelData;
}

const OrbitControls_Element = extend(OrbitControls);

function OrbitControlsElement({
  orbitRef,
}: {
  orbitRef: RefObject<OrbitControls | null>;
}) {
  const {
    camera,
    gl: { domElement },
    invalidate,
  } = useThree();

  const { levelStump, isVr } = useLevelEditor();

  useEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit || isVr) return;
    camera.near = 3;
    camera.far = 50000;
    orbit.target.set(
      -((levelStump.world_x2 - levelStump.world_x1) / 2),
      (levelStump.world_y2 - levelStump.world_y1) / 2,
      500,
    );
    camera.position.set(
      -(levelStump.world_x2 - levelStump.world_x1) / 2,
      levelStump.world_y2 - levelStump.world_y1 + 2000,
      2000,
    );
    camera.rotation.set(0, 0, 0);
    camera.updateProjectionMatrix();
    orbit.update();
    invalidate();
  }, [levelStump]);

  const handleChange = useCallback(() => invalidate(), [invalidate]);

  useEffect(() => {
    orbitRef.current?.addEventListener("change", handleChange);
    return () => orbitRef.current?.removeEventListener("change", handleChange);
  });

  return <OrbitControls_Element args={[camera, domElement]} ref={orbitRef} />;
}

const SUN_DISTANCE = 8200;

function Scene() {
  const { levelStump, levelData, isVr } = useLevelEditor();

  const levelCenterX = -(levelStump.world_x2 - levelStump.world_x1) / 2;
  const levelCenterY = (levelStump.world_y2 - levelStump.world_y1) / 2;

  const sun_dir = ((levelData.sunlight_direction ?? 45) / 180) * Math.PI;
  const sun_ele = ((levelData.sunlight_elevation ?? 45) / 180) * Math.PI;
  const sunlightVector = new Vector3(
    Math.cos(sun_dir) * Math.cos(sun_ele),
    -Math.sin(sun_dir) * Math.cos(sun_ele),
    -Math.sin(sun_ele),
  );
  sunlightVector.normalize();
  const bigLevel = levelCenterX < -5000 || levelCenterY > 5000;

  const { invalidate } = useThree();

  const lightRef = useRef<DirectionalLight>(null);

  const orbitRef = useRef<OrbitControls>(null);

  useLayoutEffect(() => {
    if (lightRef.current) {
      lightRef.current.target.position.set(levelCenterX, levelCenterY, 0);
      lightRef.current.target.updateMatrixWorld();
      lightRef.current.shadow.camera.top = 6000;
      lightRef.current.shadow.camera.right = 6000;
      lightRef.current.shadow.camera.bottom = -6000;
      lightRef.current.shadow.camera.left = -6000;
      lightRef.current.shadow.camera.far = 12000;
      lightRef.current.shadow.bias = -0.0005;
      lightRef.current.shadow.normalBias = 6;
      lightRef.current.shadow.radius = 2;
      lightRef.current.shadow.mapSize.set(4096, 4096);
      lightRef.current.shadow.updateMatrices(lightRef.current);
      invalidate();
    }
  }, []);

  useFrame(
    bigLevel
      ? () => {
          if (!lightRef.current || !orbitRef.current) return;
          const cameraPos = orbitRef.current.target;
          lightRef.current.target.position.set(
            cameraPos.x,
            cameraPos.y,
            cameraPos.z,
          );
          lightRef.current.target.updateMatrixWorld();
          lightRef.current.position.set(
            cameraPos.x + SUN_DISTANCE * sunlightVector.x,
            cameraPos.y - SUN_DISTANCE * sunlightVector.y,
            cameraPos.z - SUN_DISTANCE * sunlightVector.z,
          );
          lightRef.current.updateMatrixWorld();
          lightRef.current.shadow.updateMatrices(lightRef.current);
        }
      : () => {},
  );

  return (
    <>
      <group
        scale={isVr ? VR_WORLD_SCALE : 1}
        rotation={isVr ? VR_ROTATION : NO_ROTATION}
      >
        <OrbitControlsElement orbitRef={orbitRef} />
        <ambientLight intensity={2} />
        <directionalLight
          position={[
            levelCenterX + SUN_DISTANCE * sunlightVector.x,
            levelCenterY - SUN_DISTANCE * sunlightVector.y,
            -SUN_DISTANCE * sunlightVector.z,
          ]}
          intensity={Math.PI / 2}
          castShadow
          ref={lightRef}
        />
        <ShapeGroups />
        <Models />
        <ObjectDrawers />
        <Portals />
        <LevelFloor />
      </group>
      {isVr ? <VR /> : undefined}
    </>
  );
}

function FullscreenHtml({ children }: { children: React.ReactNode }) {
  return (
    <Html
      className={styles.fullbox}
      fullscreen
      prepend
      calculatePosition={(_el, _camera, { width, height }) => [
        width / 2,
        height / 2,
      ]}
    >
      <div>{children}</div>
    </Html>
  );
}

function Loading({ level }: { level?: string }) {
  const progress = useProgress();

  const itemSplit = progress.item.split("/");
  const model = progress.item.endsWith(".obj");

  const item = level
    ? level
    : model || progress.item.includes("level_editor")
      ? itemSplit[itemSplit.length - 1].split(".")[0]
      : itemSplit[itemSplit.length - 2];

  return (
    <FullscreenHtml>
      Loading...
      <br />
      {level ? "Level Data" : model ? "Model" : "Texture"}
      <br />
      {item}
    </FullscreenHtml>
  );
}

function Error({ reason }: { reason?: unknown }) {
  const reason_string =
    reason === undefined
      ? undefined
      : typeof reason == "string"
        ? reason
        : String(reason);
  const level =
    typeof reason_string == "string" &&
    (reason_string.includes("NetworkError") ||
      reason_string.includes("JSON.parse"));

  return (
    <FullscreenHtml>
      Error...
      <img src="/nojs.png" />
      {level ? "Level Loading Failed" : reason_string}
    </FullscreenHtml>
  );
}

function createFloorPosGetter(levelData?: LevelData) {
  if (!levelData) return () => 0;
  const objs: Mesh[] = [];
  for (const shape_group of levelData.shape_groups_array) {
    if (shape_group.shapes_array) {
      for (const shape of shape_group.shapes_array) {
        if (
          (shape.solid || shape.water) &&
          shape.flat &&
          shape.solid &&
          !shape.wall_collider &&
          !shape.shadow_caster
        ) {
          const mesh = new Mesh(createShapeGeometry(shape, 0));
          mesh.position.set(
            -(shape_group.x ?? 0),
            shape_group.y ?? 0,
            shape_group.z ?? 0,
          );
          mesh.updateMatrixWorld();
          objs.push(mesh);
        }
      }
    }
  }
  return (x: number, y: number, z_max?: number) => {
    const ray = new Raycaster(
      new Vector3(-x, y, z_max ?? 999999),
      new Vector3(0, 0, -1),
    );
    const intersects = ray.intersectObjects(objs);
    if (!intersects.length) return 0;
    return intersects[0].point.z;
  };
}

const VR_WORLD_SCALE = 0.005;
const VR_ROTATION = new Euler(-Math.PI / 2);
const NO_ROTATION = new Euler();

function VR({ children }: PropsWithChildren) {
  const { isVr } = useLevelEditor();

  const [vrModule, setVrModule] = useState<typeof import("./VR.tsx") | null>(
    null,
  );
  useEffect(() => {
    if (!isVr || vrModule) return;
    import("./VR.tsx").then((module) => setVrModule(module));
  }, [isVr]);

  const Wrapper = vrModule?.VRWrapper;

  return isVr && Wrapper ? <Wrapper>{children}</Wrapper> : children;
}

export default function LevelEditor() {
  const { L } = useLocalization();

  const { level } = useParams();

  const [isVr, setIsVr] = useState(false);

  Object3D.DEFAULT_UP = new Vector3(0, 0, 1);

  const [levelData, setLevelData] = useState<undefined | LevelData>(undefined);
  const [loadedLevelData, setLoadedLevelData] = useState<undefined | string>(
    undefined,
  );
  const [loadFailed, setLoadFailed] = useState("");

  const [shadows, setShadows] = useLocalStorage("levelEditorShadows", true);

  const levelStump =
    level != undefined
      ? WORLD_DATA.level_stumps_array.find((stump) => stump.name == level)
      : undefined;

  const [viewMode, setViewMode] = useState(EditorViewMode.VisiblePlusObjects);

  const [selected, setSelected] = useState<EditorSelected>({
    type: EditorSelectedType.None,
    id: undefined,
    id2: undefined,
  });
  const clearSelected = () =>
    setSelected({
      type: EditorSelectedType.None,
      id: undefined,
      id2: undefined,
    });

  useEffect(() => {
    clearSelected();
    if (levelStump == undefined) return;
    const level_prefix = AREA_ID_DIRS[(levelStump.area_id ?? -1) + 1];
    fetch(
      `${import.meta.env.VITE_DATA_URL}world_data/${level_prefix}${level}.json`,
    )
      .then((res) => res.json())
      .then((data) => {
        setLevelData(ParseLevelData(data, []) as LevelData);
        setLoadedLevelData(level);
        setLoadFailed("");
      })
      .catch((reason) => {
        setLevelData(undefined);
        setLoadedLevelData("");
        setLoadFailed((reason as TypeError).message);
      });
  }, [level]);

  const navigate = useNavigate();

  const context = useMemo<LevelEditorContextType>(
    () => ({
      viewMode,
      levelData: levelData as LevelData,
      levelStump: levelStump as LevelStump,
      palette: WORLD_DATA.palettes[levelData?.palette_name ?? "default"],
      getFloorPos: createFloorPosGetter(levelData),
      isVr,
      isSelected: (type, id, id2) =>
        selected.type == type &&
        selected.id == id &&
        (id2 === undefined || selected.id2 == id2),
      setSelected: (type, id, id2) => setSelected({ type, id, id2 }),
    }),
    [viewMode, levelData, levelStump, isVr, selected],
  );

  const isLevelLoading = !levelData || loadedLevelData != level;

  return (
    <div className={styles.container}>
      <OpenGraph
        title={`Level Viewer - ${L("common.branding")}`}
        image={"/gameassets/sprMainmenu/3.png"}
        url={"/modding/level/"}
        description={"Level Viewer for Beastieball"}
      />
      <Header
        title="Level Viewer"
        returnButtonTitle="Beastieball Modding Tools"
        returnButtonTo="/modding/"
        secretPage={true}
      />
      <div className={styles.settings}>
        <label>
          Level:{" "}
          <select
            value={level}
            onChange={(event) => {
              clearSelected();
              setLevelData(undefined);
              setLoadedLevelData("");
              navigate(`/modding/level/${event.currentTarget.value}`);
            }}
          >
            {WORLD_DATA.level_stumps_array
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((level) => (
                <option key={level.name} value={level.name}>
                  {level.name}
                </option>
              ))}
          </select>
        </label>
        {" - "}
        <label>
          Custom:{" "}
          <input
            type="file"
            onChange={(event) => {
              const files = event.currentTarget.files;
              if (files) {
                files[0].text().then((data) => setLevelData(JSON.parse(data)));
              }
            }}
          />
        </label>
        {" - "}
        <label>
          View:{" "}
          <select
            onChange={(event) => setViewMode(Number(event.currentTarget.value))}
          >
            <option value={EditorViewMode.VisiblePlusObjects}>
              Only Visible + Hidden Objects
            </option>
            <option value={EditorViewMode.Visible}>Only Visible</option>
            <option value={EditorViewMode.Collision}>Only Collision</option>
            <option value={EditorViewMode.All}>All</option>
          </select>
        </label>
        {" - "}
        <label>
          Shadows:{" "}
          <input
            type="checkbox"
            checked={shadows}
            onChange={() => setShadows(!shadows)}
          />
        </label>
        {" - "}
        <Link to="/map/">Map</Link>
        {" - "}
        <button onClick={() => setIsVr(true)}>Enter VR</button>
      </div>
      <LevelEditorContext.Provider value={context}>
        <div className={styles.canvasContainer}>
          <Canvas
            className={styles.canvas}
            frameloop="demand"
            shadows={shadows ? "percentage" : undefined}
            linear
            flat
            onPointerMissed={() => clearSelected()}
          >
            {loadFailed.length ? (
              <Error reason={loadFailed} />
            ) : (
              <VR>
                <ErrorBoundary
                  fallbackRender={(props) => <Error reason={props.error} />}
                >
                  <Suspense fallback={<Loading />}>
                    {levelStump ? (
                      isLevelLoading ? (
                        <Loading level={level} />
                      ) : (
                        <Scene />
                      )
                    ) : null}
                  </Suspense>
                </ErrorBoundary>
              </VR>
            )}
          </Canvas>
          {!isLevelLoading && selected.type != EditorSelectedType.None && (
            <div className={styles.properties}>
              <SelectedPane selection={selected} />
            </div>
          )}
        </div>
      </LevelEditorContext.Provider>
    </div>
  );
}
