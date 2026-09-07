export type CloudProvider = "AWS" | "Azure" | "GCP" | "Custom";

export type Point = {
  x: number;
  y: number;
};

export type Size = {
  width: number;
  height: number;
};

export type CloudServiceTemplate = {
  serviceId: string;
  name: string;
  provider: CloudProvider;
  category: string;
  accent: string;
  iconPath: string;
};

export type ArchitectureNodeStatus = "active" | "failed" | "scaling" | "warning" | "none";
export type ArchitectureNode = {
  id: string;
  serviceId: string;
  label: string;
  provider: CloudProvider;
  category: string;
  position: Point;
  size: Size;
  accent: string;
  iconPath?: string;
  status?: ArchitectureNodeStatus;
};

export type ArchitectureEdgeMarker = "none" | "arrow" | "circle" | "diamond";

export type ArchitectureEdge = {
  id: string;
  sourceId: string;
  targetId: string;
  label: string;
  labelPosition?: Point;
  style: "solid" | "dashed" | "animated" | "secure";
  direction?: "forward" | "bidirectional" | "none"; // Deprecated
  markerStart: ArchitectureEdgeMarker;
  markerEnd: ArchitectureEdgeMarker;
  metadata: {
    protocol?: string;
    port?: string;
    payload?: string;
    latency?: string;
  };
};

export type ArchitectureAnnotation = {
  id: string;
  text: string;
  position: Point;
  targetId?: string;
};

export type ArchitectureGroupType =
  | "default"
  | "vpc"
  | "subnet"
  | "security-group"
  | "az"
  | "auto-scaling-group";

export type ArchitectureGroupTitlePosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ArchitectureGroup = {
  id: string;
  title: string;
  position: Point;
  size: Size;
  accent: string;
  type?: ArchitectureGroupType;
  titlePosition?: ArchitectureGroupTitlePosition;
};

export type AnimationLoopMode = "none" | "repeat" | "ping-pong";

export type AnimationEasing =
  | "linear"
  | "ease-in"
  | "ease-out"
  | "ease-in-out";

export type AnimationTargetType =
  | "node"
  | "edge"
  | "annotation"
  | "group"
  | "viewport";

export type AnimationActionType =
  | "show-node"
  | "highlight"
  | "show-edge"
  | "show-annotation"
  | "show-group"
  | "hide-node"
  | "hide-edge"
  | "hide-annotation"
  | "hide-group"
  | "move-node"
  | "pan-to"
  | "zoom-to"
  | "packet-flow"
  | "change-status"
  | "deployment-progress";

export type AnimationAction = {
  id?: string;
  type: AnimationActionType;
  targetId: string;
  targetType?: AnimationTargetType;
  delayMs?: number;
  durationMs: number;
  easing?: AnimationEasing;
  position?: Point;
  zoom?: number;
  status?: ArchitectureNodeStatus;
  progress?: number;
};

export type AnimationStep = {
  id: string;
  order: number;
  title: string;
  actions: AnimationAction[];
};

export type AnimationTimeline = {
  loop: boolean;
  loopMode?: AnimationLoopMode;
  speed: number;
  steps: AnimationStep[];
};

export type ArchitectureDocument = {
  id: string;
  title: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  groups: ArchitectureGroup[];
  annotations: ArchitectureAnnotation[];
  timeline: AnimationTimeline;
  updatedAt: string;
};

export type AddCloudServiceInput = Omit<
  CloudServiceTemplate,
  "accent" | "iconPath"
> & {
  position: Point;
  accent?: string;
  iconPath?: string;
};

export type ArchitectureSelection =
  | { type: "node"; id: string }
  | { type: "edge"; id: string }
  | { type: "annotation"; id: string }
  | { type: "group"; id: string };
