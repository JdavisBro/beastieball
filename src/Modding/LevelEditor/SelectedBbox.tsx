import { Box3, Object3D, Vector3 } from "three";
import { EulerArray, Vec3Array } from "./types";

export default function SelectedBbox({
  position,
  rotation,
  scale,
  bbox,
  object,
}: {
  position: Vec3Array;
  rotation: EulerArray;
  scale: Vec3Array;
  bbox?: Box3;
  object?: Object3D;
}) {
  const aabb = bbox ?? new Box3();
  if (object) {
    aabb.setFromObject(object);
  }
  const dim = new Vector3();
  aabb.getSize(dim);
  const center = new Vector3();
  aabb.getCenter(center);
  if (object) {
    center.multiplyScalar(300);
  }
  const box_position = new Vector3(
    position[0] + center.x * (scale[0] >= 0 ? 1 : -1),
    position[1] + center.y * (scale[1] >= 0 ? 1 : -1),
    position[2] + center.z * (scale[2] >= 0 ? 1 : -1),
  );
  const pivot_position = new Vector3(position[0], position[1], position[2]);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={box_position.sub(pivot_position)} scale={scale}>
        <boxGeometry args={[dim.x, dim.y, dim.z]} />
        <meshBasicMaterial wireframe color="orange" />
      </mesh>
    </group>
  );
}
