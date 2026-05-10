export type Selection =
  | { type: "none" }
  | { type: "node"; id: string }
  | { type: "edge"; id: string }
  | { type: "group"; id: string }
  | { type: "annotation"; id: string };

export type SelectedElement = Exclude<Selection, { type: "none" }>;
