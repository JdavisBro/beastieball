import useLevelEditor, {
  EditorSelectedType,
  EditorViewMode,
} from "./useLevelEditor";
import type { Portal } from "../../data/WorldData";
import { ThreeEvent } from "@react-three/fiber";

function Portal({
  portal,
  selected,
  onClick,
}: {
  portal: Portal;
  selected: boolean;
  onClick: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const { getFloorPos } = useLevelEditor();

  const floor_z = getFloorPos(portal.x ?? 0, portal.y ?? 0);

  const width = (portal.x2 ?? 0) - (portal.x1 ?? 0);
  const height = (portal.y2 ?? 0) - (portal.y1 ?? 0);
  const depth = (portal.z2 ?? 200) - (portal.z1 ?? 0);
  const center_x = (portal.x ?? 0) + (portal.x1 ?? 0) + width / 2;
  const center_y = (portal.y ?? 0) + (portal.y1 ?? 0) + height / 2;
  const center_z =
    floor_z + (portal.z_offset ?? 0) + (portal.z1 ?? 0) + depth / 2;
  return (
    <mesh position={[-center_x, center_y, center_z]} onClick={onClick}>
      <boxGeometry args={[width, height, depth]} />
      <meshBasicMaterial wireframe color={selected ? "orange" : "red"} />
    </mesh>
  );
}

export default function Portals() {
  const { levelStump, viewMode, isSelected, setSelected } = useLevelEditor();

  if (viewMode == EditorViewMode.Visible) {
    return null;
  }

  return levelStump.portals_array.map((portal, index) => (
    <Portal
      key={index}
      portal={portal}
      selected={isSelected(EditorSelectedType.Portal, index)}
      onClick={(event) => {
        setSelected(EditorSelectedType.Portal, index);
        event.stopPropagation();
      }}
    />
  ));
}
