import type {
  AnimationAction,
  AnimationLoopMode,
  AnimationTimeline
} from "../../domain/architecture";

export type NormalizedAnimationAction = Required<
  Pick<
    AnimationAction,
    "id" | "type" | "targetId" | "targetType" | "delayMs" | "durationMs" | "easing"
  >
> &
  Pick<AnimationAction, "position" | "zoom" | "status" | "progress">;

export type NormalizedAnimationStep = {
  id: string;
  order: number;
  title: string;
  actions: NormalizedAnimationAction[];
};

export type NormalizedAnimationTimeline = {
  loop: boolean;
  loopMode: AnimationLoopMode;
  speed: number;
  steps: NormalizedAnimationStep[];
};

export type ScheduledAnimationAction = {
  stepId: string;
  stepOrder: number;
  actionId: string;
  startMs: number;
  endMs: number;
  action: NormalizedAnimationAction;
};

export type ScheduledAnimationStep = {
  stepId: string;
  stepOrder: number;
  title: string;
  startMs: number;
  endMs: number;
  actions: ScheduledAnimationAction[];
};

const inferActionTargetType = (action: AnimationAction): NormalizedAnimationAction["targetType"] => {
  if (action.targetType) {
    return action.targetType;
  }

  if (action.type === "show-edge" || action.type === "hide-edge" || action.type === "packet-flow") {
    return "edge";
  }

  if (action.type === "show-annotation" || action.type === "hide-annotation") {
    return "annotation";
  }

  if (action.type === "show-group" || action.type === "hide-group") {
    return "group";
  }

  if (action.type === "pan-to" || action.type === "zoom-to") {
    return action.targetId === "viewport" ? "viewport" : "node";
  }

  return "node";
};

const normalizeAnimationAction = (
  action: AnimationAction,
  stepId: string,
  actionIndex: number
): NormalizedAnimationAction => ({
  ...action,
  id: action.id ?? `${stepId}-action-${actionIndex + 1}`,
  targetType: inferActionTargetType(action),
  delayMs: action.delayMs ?? 0,
  durationMs: action.durationMs,
  easing: action.easing ?? "linear"
});

export const normalizeAnimationTimeline = (
  timeline: AnimationTimeline
): NormalizedAnimationTimeline => ({
  loop: timeline.loop,
  loopMode: timeline.loopMode ?? (timeline.loop ? "repeat" : "none"),
  speed: timeline.speed,
  steps: timeline.steps.map((step, index) => ({
    ...step,
    order: index + 1,
    actions: step.actions.map((action, actionIndex) =>
      normalizeAnimationAction(action, step.id, actionIndex)
    )
  }))
});

export const buildTimelineStepWindows = (
  timeline: NormalizedAnimationTimeline
): ScheduledAnimationStep[] => {
  let cursorMs = 0;

  return timeline.steps.map((step) => {
    const startMs = cursorMs;
    let stepCursorMs = cursorMs;

    const scheduledActions = step.actions.map((action) => {
      const startMs = stepCursorMs + action.delayMs;
      const endMs = startMs + action.durationMs;
      stepCursorMs = endMs;

      return {
        stepId: step.id,
        stepOrder: step.order,
        actionId: action.id,
        startMs,
        endMs,
        action
      } satisfies ScheduledAnimationAction;
    });

    cursorMs = stepCursorMs;
    return {
      actions: scheduledActions,
      endMs: stepCursorMs,
      startMs,
      stepId: step.id,
      stepOrder: step.order,
      title: step.title
    } satisfies ScheduledAnimationStep;
  });
};

export const buildTimelineSchedule = (
  timeline: NormalizedAnimationTimeline
): ScheduledAnimationAction[] => buildTimelineStepWindows(timeline).flatMap((step) => step.actions);

export const getTimelineDuration = (schedule: ScheduledAnimationAction[]) =>
  schedule.at(-1)?.endMs ?? 0;
