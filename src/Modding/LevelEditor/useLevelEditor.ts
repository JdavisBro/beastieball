import { createContext, useContext } from "react";
import { LevelData } from "./types";
import { LevelStump } from "../../data/WorldData";

export enum EditorViewMode {
  VisiblePlusObjects,
  Visible,
  Collision,
  All,
}

export enum EditorSelectedType {
  None,
  Shape,
  Object,
  Model,
  Portal,
}

type EditorSelectedNotNone = Exclude<
  EditorSelectedType,
  EditorSelectedType.None
>;

export type EditorSelected =
  | { type: EditorSelectedType.None; id: undefined; id2: undefined }
  | { type: EditorSelectedNotNone; id: number; id2?: number };

export type LevelEditorContextType = {
  viewMode: EditorViewMode;
  levelData: LevelData;
  levelStump: LevelStump;
  palette: number[];
  getFloorPos: (x: number, y: number, z_max?: number) => number;
  isVr: boolean;
  isSelected: (
    type: EditorSelectedNotNone,
    id: number,
    id2?: number,
  ) => boolean;
  setSelected: (type: EditorSelectedNotNone, id: number, id2?: number) => void;
};

export const LevelEditorContext = createContext<LevelEditorContextType>(
  {} as LevelEditorContextType,
);

export default function useLevelEditor() {
  return useContext(LevelEditorContext);
}
