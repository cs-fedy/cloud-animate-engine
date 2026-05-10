import { describe, expect, it } from "vitest";
import type { AnimationTimeline } from "../../domain/architecture";
import {
  buildTimelineSchedule,
  getTimelineDuration,
  normalizeAnimationTimeline
} from "./timelineSchedule";

describe("timeline schedule", () => {
  it("normalizes legacy actions and loop metadata", () => {
    const normalized = normalizeAnimationTimeline({
      loop: true,
      speed: 1,
      steps: [
        {
          id: "step-1",
          order: 9,
          title: "Highlight API",
          actions: [
            {
              type: "highlight",
              targetId: "node-1",
              durationMs: 800
            }
          ]
        }
      ]
    } satisfies AnimationTimeline);

    expect(normalized.loopMode).toBe("repeat");
    expect(normalized.steps[0].order).toBe(1);
    expect(normalized.steps[0].actions[0]).toMatchObject({
      targetId: "node-1",
      targetType: "node",
      delayMs: 0,
      easing: "linear",
      durationMs: 800
    });
    expect(normalized.steps[0].actions[0].id).toBeTruthy();
  });

  it("builds a sequential schedule with per-action delays", () => {
    const schedule = buildTimelineSchedule(
      normalizeAnimationTimeline({
        loop: false,
        speed: 1,
        steps: [
          {
            id: "step-1",
            order: 1,
            title: "First",
            actions: [
              {
                id: "action-1",
                type: "highlight",
                targetId: "node-1",
                targetType: "node",
                delayMs: 100,
                durationMs: 400,
                easing: "ease-in"
              },
              {
                id: "action-2",
                type: "show-edge",
                targetId: "edge-1",
                targetType: "edge",
                delayMs: 200,
                durationMs: 300,
                easing: "linear"
              }
            ]
          },
          {
            id: "step-2",
            order: 2,
            title: "Second",
            actions: [
              {
                id: "action-3",
                type: "show-annotation",
                targetId: "annotation-1",
                targetType: "annotation",
                delayMs: 50,
                durationMs: 150,
                easing: "ease-out"
              }
            ]
          }
        ]
      })
    );

    expect(schedule).toHaveLength(3);
    expect(schedule[0]).toMatchObject({
      stepId: "step-1",
      actionId: "action-1",
      startMs: 100,
      endMs: 500
    });
    expect(schedule[1]).toMatchObject({
      stepId: "step-1",
      actionId: "action-2",
      startMs: 700,
      endMs: 1000
    });
    expect(schedule[2]).toMatchObject({
      stepId: "step-2",
      actionId: "action-3",
      startMs: 1050,
      endMs: 1200
    });
    expect(getTimelineDuration(schedule)).toBe(1200);
  });
});
