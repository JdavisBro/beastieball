import { DoubleSide, Mesh, Object3D } from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { ThreeEvent, useLoader } from "@react-three/fiber";
import { Fragment } from "react";

import type { EulerArray, Model, Vec3Array } from "./types";
import {
  DefaultMaterial,
  MeshColoredShader,
  TexturedColoredShader,
  TexturedShader,
} from "./MaterialShader";
import useLevelEditor, {
  EditorSelectedType,
  EditorViewMode,
} from "./useLevelEditor";
import { bgrDecimalToRgb } from "../../utils/color";
import SelectedBbox from "./SelectedBbox";

function deg2rad(deg: number) {
  return (deg / 180) * Math.PI;
}

function getModelRotationScale(model: Model): {
  rotation: EulerArray;
  scale: Vec3Array;
} {
  const u_scale = model.u_scale ?? 1;

  const flip_x = model.x_scale && model.x_scale < 0 ? -1 : 1;
  const flip_y = model.y_scale && model.y_scale < 0 ? -1 : 1;
  const flip_z = model.z_scale && model.z_scale < 0 ? -1 : 1;

  return {
    rotation: [
      // still broken probably // accounting for scale flipping, three doesn't do it the same as the game...
      deg2rad(flip_y * flip_z * (model.x_angle ?? 0)),
      deg2rad(flip_x * flip_z * (model.y_angle ?? 0)),
      deg2rad(flip_x * flip_y * (model.z_angle ?? 0)),
      "ZYX",
    ],
    scale: [
      (model.x_scale ?? 300) * u_scale,
      (model.y_scale ?? 300) * u_scale,
      (model.z_scale ?? 300) * u_scale,
    ],
  };
}

function ModelChild({
  child,
  model,
  position,
  rotation,
  scale,
  onClick,
}: {
  child: Mesh | Object3D;
  model: Model;
  position: Vec3Array;
  rotation: EulerArray;
  scale: Vec3Array;
  onClick: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const [name, texture_name, texture_slotS, palette_slot, _index, colorS] =
    child.name.split("#");

  const collider = name.includes("COLLIDER");
  const visible = !collider || name.includes("VISIBLE");
  const shadow_caster = visible && !name.includes("NOSHADOW");

  const { viewMode } = useLevelEditor();
  if (
    !(
      viewMode == EditorViewMode.All ||
      (viewMode == EditorViewMode.Collision && collider) ||
      ((viewMode == EditorViewMode.Visible ||
        viewMode == EditorViewMode.VisiblePlusObjects) &&
        visible)
    )
  )
    return null;

  const texture_slot = Number(texture_slotS);
  const color = Number(colorS);
  const paletteRef =
    model?.palettes?.array?.[
      Math.max(0, Number(palette_slot) - 1) % model.palettes.array.length
    ];

  return (child as { isMesh: boolean }).isMesh ? (
    <mesh
      onClick={onClick}
      position={position}
      rotation={rotation}
      scale={scale}
      geometry={(child as Mesh).geometry}
      castShadow={shadow_caster}
      receiveShadow
    >
      {texture_slot >= 100 ? (
        <TexturedShader textureName={texture_name} />
      ) : texture_slot >= 99 ? (
        <TexturedColoredShader
          textureName={texture_name}
          paletteRef={paletteRef}
          color={color}
        />
      ) : color > -1 ? (
        <DefaultMaterial color={bgrDecimalToRgb(color)} side={DoubleSide} />
      ) : (
        <MeshColoredShader paletteRef={paletteRef} />
      )}
    </mesh>
  ) : null;
}

export function ModelElem({
  model,
  useFloorPos,
  selected,
  onClick,
}: {
  model: Model;
  useFloorPos?: boolean;
  selected: boolean;
  onClick: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const { getFloorPos } = useLevelEditor();
  const model_obj = useLoader(
    OBJLoader,
    `${import.meta.env.VITE_DATA_URL}models_obj/${model.model_filename}.obj`,
  );

  const { viewMode } = useLevelEditor();
  if (viewMode == EditorViewMode.Visible && (model.effect_layer ?? 0) > 0)
    return;
  const x = model.x ?? 0;
  const y = model.y ?? 0;
  const z =
    (useFloorPos ?? true)
      ? getFloorPos(x, y) + (model.z ?? 0)
      : (model?.z ?? 0);

  const position: Vec3Array = [-x, y, z];
  const { rotation, scale } = getModelRotationScale(model);

  return model_obj.children.map((child, index) => (
    <Fragment key={index}>
      <ModelChild
        key={child.name}
        onClick={onClick}
        child={child}
        model={model}
        position={position}
        rotation={rotation}
        scale={scale}
      />
      {selected && (
        <SelectedBbox
          position={position}
          object={model_obj}
          rotation={rotation}
          scale={scale}
        />
      )}
    </Fragment>
  ));
}

export function Models() {
  const { levelData, isSelected, setSelected } = useLevelEditor();
  return levelData.models_array?.map((model, index) => (
    <ModelElem
      key={index}
      model={model}
      selected={isSelected(EditorSelectedType.Model, index)}
      onClick={(event) => {
        setSelected(EditorSelectedType.Model, index);
        event.stopPropagation();
      }}
    />
  ));
}
