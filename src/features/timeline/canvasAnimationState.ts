import type { ArchitectureDocument, Point } from "../../domain/architecture";
import {
  buildTimelineSchedule,
  normalizeAnimationTimeline,
  type NormalizedAnimationAction
} from "./timelineSchedule";

export type CanvasAnimationState = {
  highlightedTargetIds: ReadonlySet<string>;
  hiddenTargetIds: ReadonlySet<string>;
  nodePositions: ReadonlyMap<string, Point>;
  nodeStatuses: ReadonlyMap<string, string>;
  nodeDeploymentProgress: ReadonlyMap<string, number>;
  packetEdgeIds: ReadonlySet<string>;
  viewportPosition?: Point;
  viewportZoom?: number;
  visibleTargetIds: ReadonlySet<string>;
};

export const createEmptyCanvasAnimationState = (): CanvasAnimationState => ({
  highlightedTargetIds: new Set(),
  hiddenTargetIds: new Set(),
  nodePositions: new Map(),
  nodeStatuses: new Map(),
  nodeDeploymentProgress: new Map(),
  packetEdgeIds: new Set(),
  visibleTargetIds: new Set()
});

const nodeCenter = (document: ArchitectureDocument, nodeId: string): Point | undefined => {
  const node = document.nodes.find((item) => item.id === nodeId);

  if (!node) {
    return undefined;
  }

  return {
    x: node.position.x + node.size.width / 2,
    y: node.position.y + node.size.height / 2
  };
};

const applyEasing = (progress: number, easing: NormalizedAnimationAction["easing"] = "linear") => {
  switch (easing) {
    case "ease-in":
      return progress * progress;
    case "ease-out":
      return 1 - Math.pow(1 - progress, 2);
    case "ease-in-out":
      return progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    case "linear":
    default:
      return progress;
  }
};

const interpolateNumber = (start: number, end: number, progress: number) =>
  start + (end - start) * progress;

const interpolatePoint = (start: Point, end: Point, progress: number): Point => ({
  x: interpolateNumber(start.x, end.x, progress),
  y: interpolateNumber(start.y, end.y, progress)
});

const applyActionToState = (
  document: ArchitectureDocument,
  action: NormalizedAnimationAction,
  state: {
    highlightedTargetIds: Set<string>;
    hiddenTargetIds: Set<string>;
    nodePositions: Map<string, Point>;
    nodeStatuses: Map<string, string>;
    nodeDeploymentProgress: Map<string, number>;
    packetEdgeIds: Set<string>;
    viewportPosition?: Point;
    viewportZoom?: number;
    visibleTargetIds: Set<string>;
  },
  progress: number = 1,
  baseState?: {
    nodePositions: Map<string, Point>;
    nodeStatuses: Map<string, string>;
    nodeDeploymentProgress: Map<string, number>;
    viewportPosition?: Point;
    viewportZoom?: number;
  }
) => {
  if (progress > 0) {
    if (action.type === "highlight") {
      state.highlightedTargetIds.add(action.targetId);
      state.visibleTargetIds.add(action.targetId);
    }
    if (
      action.type === "show-node" ||
      action.type === "show-edge" ||
      action.type === "show-annotation" ||
      action.type === "show-group"
    ) {
      state.hiddenTargetIds.delete(action.targetId);
      state.visibleTargetIds.add(action.targetId);
    }
    if (
      action.type === "hide-node" ||
      action.type === "hide-edge" ||
      action.type === "hide-annotation" ||
      action.type === "hide-group"
    ) {
      state.visibleTargetIds.delete(action.targetId);
      state.highlightedTargetIds.delete(action.targetId);
      state.hiddenTargetIds.add(action.targetId);
    }
    if (action.type === "packet-flow") {
      state.packetEdgeIds.add(action.targetId);
      state.visibleTargetIds.add(action.targetId);
    }
    if (action.type === "change-status" && action.status) {
      state.nodeStatuses.set(action.targetId, action.status);
    }
    if (action.type === "deployment-progress" && action.progress !== undefined) {
      if (progress >= 1) {
        state.nodeDeploymentProgress.set(action.targetId, action.progress);
      } else if (baseState) {
        const startProgress = baseState.nodeDeploymentProgress.get(action.targetId) ?? 0;
        state.nodeDeploymentProgress.set(
          action.targetId,
          interpolateNumber(startProgress, action.progress, progress)
        );
      } else {
        state.nodeDeploymentProgress.set(action.targetId, action.progress * progress);
      }
    }
  }

  if (action.type === "move-node" && action.position) {
    state.visibleTargetIds.add(action.targetId);
    if (progress >= 1) {
      state.nodePositions.set(action.targetId, action.position);
    } else if (baseState) {
      const startPos =
        baseState.nodePositions.get(action.targetId) ??
        document.nodes.find((n) => n.id === action.targetId)?.position;
      if (startPos) {
        state.nodePositions.set(
          action.targetId,
          interpolatePoint(startPos, action.position, progress)
        );
      }
    }
  }

  if (action.type === "pan-to") {
    const endPos =
      action.targetType === "viewport" || action.targetId === "viewport"
        ? action.position
        : nodeCenter(document, action.targetId);

    if (endPos) {
      if (progress >= 1) {
        state.viewportPosition = endPos;
      } else if (baseState) {
        const startPos = baseState.viewportPosition;
        if (startPos) {
          state.viewportPosition = interpolatePoint(startPos, endPos, progress);
        } else {
          state.viewportPosition = endPos;
        }
      }
    }
  }

  if (action.type === "zoom-to" && action.zoom !== undefined) {
    const endPos =
      action.targetType === "viewport" || action.targetId === "viewport"
        ? action.position ?? state.viewportPosition
        : nodeCenter(document, action.targetId) ?? state.viewportPosition;

    if (progress >= 1) {
      state.viewportZoom = action.zoom;
      if (endPos) {
        state.viewportPosition = endPos;
      }
    } else if (baseState) {
      const startZoom = baseState.viewportZoom ?? 1;
      state.viewportZoom = interpolateNumber(startZoom, action.zoom, progress);
      const startPos = baseState.viewportPosition;
      if (startPos && endPos) {
        state.viewportPosition = interpolatePoint(startPos, endPos, progress);
      } else if (endPos) {
        state.viewportPosition = endPos;
      }
    }
  }
};

const createMutableCanvasAnimationState = () => ({
  highlightedTargetIds: new Set<string>(),
  hiddenTargetIds: new Set<string>(),
  nodePositions: new Map<string, Point>(),
  nodeStatuses: new Map<string, string>(),
  nodeDeploymentProgress: new Map<string, number>(),
  packetEdgeIds: new Set<string>(),
  viewportPosition: undefined as Point | undefined,
  viewportZoom: undefined as number | undefined,
  visibleTargetIds: new Set<string>()
});

const toReadonlyState = (
  state: ReturnType<typeof createMutableCanvasAnimationState>
): CanvasAnimationState => ({
  highlightedTargetIds: state.highlightedTargetIds,
  hiddenTargetIds: state.hiddenTargetIds,
  nodePositions: state.nodePositions,
  nodeStatuses: state.nodeStatuses,
  nodeDeploymentProgress: state.nodeDeploymentProgress,
  packetEdgeIds: state.packetEdgeIds,
  viewportPosition: state.viewportPosition,
  viewportZoom: state.viewportZoom,
  visibleTargetIds: state.visibleTargetIds
});

export const buildCanvasAnimationState = (
  document: ArchitectureDocument,
  activeStepId: string | null
): CanvasAnimationState => {
  const activeStep = normalizeAnimationTimeline(document.timeline).steps.find(
    (step) => step.id === activeStepId
  );

  if (!activeStep) {
    return createEmptyCanvasAnimationState();
  }

  const state = createMutableCanvasAnimationState();

  for (const action of activeStep.actions) {
    applyActionToState(document, action, state);
  }

  return toReadonlyState(state);
};

const persistentActionTypes = new Set([
  "show-node",
  "show-edge",
  "show-annotation",
  "show-group",
  "hide-node",
  "hide-edge",
  "hide-annotation",
  "hide-group",
  "move-node",
  "pan-to",
  "zoom-to",
  "change-status",
  "deployment-progress"
]);

export const buildCanvasAnimationStateAtPlayhead = (
  document: ArchitectureDocument,
  playheadMs: number
): CanvasAnimationState => {
  const baseState = createMutableCanvasAnimationState();
  const schedule = buildTimelineSchedule(normalizeAnimationTimeline(document.timeline));

  const activeActions: { action: NormalizedAnimationAction; progress: number }[] = [];

  for (const scheduledAction of schedule) {
    if (playheadMs >= scheduledAction.endMs) {
      if (persistentActionTypes.has(scheduledAction.action.type)) {
        applyActionToState(document, scheduledAction.action, baseState, 1);
      }
    } else if (playheadMs >= scheduledAction.startMs && playheadMs < scheduledAction.endMs) {
      const rawProgress =
        (playheadMs - scheduledAction.startMs) /
        Math.max(1, scheduledAction.endMs - scheduledAction.startMs);
      const progress = applyEasing(rawProgress, scheduledAction.action.easing);
      activeActions.push({ action: scheduledAction.action, progress });
    }
  }

  const state = {
    highlightedTargetIds: new Set(baseState.highlightedTargetIds),
    hiddenTargetIds: new Set(baseState.hiddenTargetIds),
    nodePositions: new Map(baseState.nodePositions),
    nodeStatuses: new Map(baseState.nodeStatuses),
    nodeDeploymentProgress: new Map(baseState.nodeDeploymentProgress),
    packetEdgeIds: new Set(baseState.packetEdgeIds),
    viewportPosition: baseState.viewportPosition,
    viewportZoom: baseState.viewportZoom,
    visibleTargetIds: new Set(baseState.visibleTargetIds)
  };

  for (const { action, progress } of activeActions) {
    applyActionToState(document, action, state, progress, baseState);
  }

  return toReadonlyState(state);
};
