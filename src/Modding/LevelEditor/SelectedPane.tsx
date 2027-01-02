import InfoBox from "../../shared/InfoBox";
import useLevelEditor, {
  EditorSelected,
  EditorSelectedType,
} from "./useLevelEditor";
import styles from "./LevelEditor.module.css";
import { useNavigate } from "react-router-dom";

function Property({
  name,
  value,
  buttonText,
  handleButtonPress,
}: {
  name: string;
  value: string | number | boolean;
  buttonText?: string;
  handleButtonPress?: () => void;
}) {
  return (
    <label className={styles.property}>
      {name}: <input type="text" readOnly value={String(value)} />
      {buttonText && handleButtonPress && (
        <button onClick={handleButtonPress}>{buttonText}</button>
      )}
    </label>
  );
}

function OtherKeyProperties({
  object,
  known_keys,
}: {
  object: any;
  known_keys: string[];
}) {
  return Object.keys(object)
    .filter((key) => !known_keys.includes(key))
    .map((key) => (
      <Property
        key={key}
        name={key}
        value={
          typeof object[key] == "object"
            ? JSON.stringify(object[key])
            : object[key]
        }
      />
    ));
}

/* prettier-ignore */
const SHAPE_GROUP_KEYS = [
  "_", "x", "y", "z",
  "water", "effect", "shapes_array",
];

/* prettier-ignore */
const SHAPE_KEYS = [
  "_", "x", "y", "z",
  "water", "effect", "shapes_array",
  "visible",
  "solid", "thickness", "water",
  "wall_collider", "shadow_caster",
  "fan", "flat",
  "grass_model_array", "grass_cover_update_v1",
  "palette_reference", "side_palette_reference",
  "points_array", "ramp",
];

function ShapeProperties({
  groupIndex,
  index,
}: {
  groupIndex: number;
  index: number;
}) {
  const { levelData } = useLevelEditor();

  const shapeGroup = levelData.shape_groups_array[groupIndex];
  if (!shapeGroup.shapes_array) return null;
  const shape = shapeGroup.shapes_array[index];
  if (!shape) return null;

  return (
    <>
      <InfoBox header="Shape Group">
        <Property name="x" value={shapeGroup.x ?? 0} />
        <Property name="y" value={shapeGroup.y ?? 0} />
        <Property name="z" value={shapeGroup.z ?? 0} />
        <Property name="water" value={shapeGroup.water ?? false} />
        <Property name="effect" value={shapeGroup.effect ?? 0} />
        <Property
          name="shapes_array"
          value={JSON.stringify(shapeGroup.shapes_array ?? {})}
        />
        <OtherKeyProperties object={shapeGroup} known_keys={SHAPE_GROUP_KEYS} />
      </InfoBox>
      <InfoBox header="Shape">
        <Property name="x" value={shape.x ?? 0} />
        <Property name="y" value={shape.y ?? 0} />
        <Property name="z" value={shape.z ?? 0} />
        <Property name="visible" value={!!(shape.visible ?? true)} />
        <Property name="solid" value={!!(shape.solid ?? true)} />
        <Property name="thickness" value={shape.thickness ?? 0} />
        <Property name="water" value={shape.water ?? false} />
        <Property name="wall_collider" value={shape.wall_collider ?? false} />
        <Property name="shadow_caster" value={shape.shadow_caster ?? false} />
        <Property name="fan" value={shape.fan ?? 0} />
        <Property name="flat" value={!!(shape.flat ?? 0)} />
        <Property
          name="grass_model_array"
          value={JSON.stringify(shape.grass_model_array ?? {})}
        />
        <Property
          name="grass_cover_update_v1"
          value={!!(shape.grass_cover_update_v1 ?? 0)}
        />
        <Property name="object" value={JSON.stringify(shape.object ?? {})} />
        <Property
          name="palette_reference"
          value={JSON.stringify(shape.palette_reference ?? {})}
        />
        <Property
          name="points_array"
          value={JSON.stringify(shape.points_array ?? {})}
        />
        <Property name="ramp" value={JSON.stringify(shape.ramp ?? {})} />
        <Property
          name="side_palette_reference"
          value={JSON.stringify(shape.side_palette_reference ?? {})}
        />
        <OtherKeyProperties object={shape} known_keys={SHAPE_KEYS} />
      </InfoBox>
    </>
  );
}

/* prettier-ignore */
const MODEL_KEYS = [
  "_", "name", "model_filename",
  "x", "y", "z",
  "u_scale", "x_scale", "y_scale", "z_scale",
  "x_angle", "y_angle", "z_angle",
  "shadow_caster",
  "has_switches", "switches",
  "has_spawns", "spawns",
  "has_conditional", "conditional", "conditional_partial",
  "palettes",
  "am_static",
  "effect_layer",
  "rustle",
  "near_clips",
];

function ModelProperties({ index }: { index: number }) {
  const { levelData } = useLevelEditor();

  if (!levelData.models_array) return null;
  const model = levelData.models_array[index];
  if (!model) return null;

  return (
    <InfoBox header="Model">
      <Property name="name" value={model.name ?? ""} />
      <Property name="model_filename" value={model.model_filename ?? ""} />
      <Property name="x" value={model.x ?? 0} />
      <Property name="y" value={model.y ?? 0} />
      <Property name="z" value={model.z ?? 0} />
      <Property name="u_scale" value={model.u_scale ?? 1} />
      <Property name="x_scale" value={model.x_scale ?? 300} />
      <Property name="y_scale" value={model.y_scale ?? 300} />
      <Property name="z_scale" value={model.z_scale ?? 300} />
      <Property name="x_angle" value={model.x_angle ?? 0} />
      <Property name="y_angle" value={model.y_angle ?? 0} />
      <Property name="z_angle" value={model.z_angle ?? 0} />
      <Property name="shadow_caster" value={model.shadow_caster ?? true} />
      <Property name="has_switches" value={model.has_switches ?? false} />
      <Property name="switches" value={JSON.stringify(model.switches ?? {})} />
      <Property name="has_spawns" value={model.has_spawns ?? false} />
      <Property name="spawns" value={JSON.stringify(model.spawns ?? {})} />
      <Property name="has_conditional" value={model.has_conditional ?? false} />
      <Property
        name="conditional"
        value={JSON.stringify(model.conditional ?? {})}
      />
      <Property
        name="conditional_partial"
        value={JSON.stringify(model.conditional_partial ?? {})}
      />
      <Property name="palettes" value={JSON.stringify(model.palettes ?? {})} />
      <Property name="am_static" value={model.am_static ?? true} />
      <Property name="effect_layer" value={model.effect_layer ?? 0} />
      <Property name="rustle" value={model.rustle ?? false} />
      <Property name="near_clips" value={model.near_clips ?? true} />
      <OtherKeyProperties object={model} known_keys={MODEL_KEYS} />
    </InfoBox>
  );
}

const OBJECT_KEYS = ["_", "name", "obj_guid", "object", "x", "y", "z"];

function ObjectProperties({ index }: { index: number }) {
  const { levelData } = useLevelEditor();

  if (!levelData.objects_array) return null;
  const object = levelData.objects_array[index];
  if (!object) return null;

  return (
    <InfoBox header="Object">
      <Property name="name" value={object.name ?? ""} />
      <Property name="object" value={object.object ?? ""} />
      <Property name="obj_guid" value={object.obj_guid ?? ""} />
      <Property name="x" value={object.x ?? 0} />
      <Property name="y" value={object.y ?? 0} />
      <Property name="z" value={object.z ?? 0} />
      <OtherKeyProperties object={object} known_keys={OBJECT_KEYS} />
    </InfoBox>
  );
}

/* prettier-ignore */
const PORTAL_KEYS = [
  "_", "x", "y", "z_offset", "ground_z",
  "x1", "y1", "z1",
  "x2", "y2", "z2",
  "destination", "index", "direction", "door",
];

function PortalProperties({ index }: { index: number }) {
  const { levelStump } = useLevelEditor();
  const navigate = useNavigate();

  const portal = levelStump.portals_array[index];
  if (!portal) return null;

  return (
    <InfoBox header="Portal">
      <Property name="x" value={portal.x ?? 0} />
      <Property name="y" value={portal.y ?? 0} />
      <Property name="z_offset" value={portal.z_offset ?? 0} />
      <Property name="x1" value={portal.x1 ?? 0} />
      <Property name="y1" value={portal.y1 ?? 0} />
      <Property name="z1" value={portal.z1 ?? 0} />
      <Property name="x2" value={portal.x2 ?? 0} />
      <Property name="y2" value={portal.y2 ?? 0} />
      <Property name="z2" value={portal.z2 ?? 0} />
      <Property
        name="destination"
        value={portal.destination ?? ""}
        buttonText="Go"
        handleButtonPress={() =>
          navigate(`/modding/level/${portal.destination ?? ""}`)
        }
      />
      <Property name="index" value={portal.index ?? 0} />
      <Property name="direction" value={portal.direction ?? 0} />
      <Property name="door" value={!!portal.door} />
      <OtherKeyProperties object={portal} known_keys={PORTAL_KEYS} />
    </InfoBox>
  );
}

export default function SelectedPane({
  selection,
}: {
  selection: EditorSelected;
}) {
  switch (selection.type) {
    case EditorSelectedType.Shape:
      return (
        <ShapeProperties groupIndex={selection.id} index={selection.id2 ?? 0} />
      );
    case EditorSelectedType.Model:
      return <ModelProperties index={selection.id} />;
    case EditorSelectedType.Object:
      return <ObjectProperties index={selection.id} />;
    case EditorSelectedType.Portal:
      return <PortalProperties index={selection.id} />;
  }
  return <div></div>;
}
