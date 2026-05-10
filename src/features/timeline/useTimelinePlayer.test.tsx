import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnimationTimeline } from "../../domain/architecture";
import { useTimelinePlayer } from "./useTimelinePlayer";

type FrameRequestMap = Map<number, FrameRequestCallback>;

const timelineFixture = (loopMode: AnimationTimeline["loopMode"] = "none"): AnimationTimeline => ({
  loop: loopMode !== "none",
  loopMode,
  speed: 1,
  steps: [
    {
      id: "step-1",
      order: 1,
      title: "First",
      actions: [{ type: "highlight", targetId: "node-1", durationMs: 500 }]
    },
    {
      id: "step-2",
      order: 2,
      title: "Second",
      actions: [
        {
          type: "highlight",
          targetId: "node-2",
          delayMs: 100,
          durationMs: 400
        }
      ]
    }
  ]
});

const TimelineHarness = ({
  initialPlaying = false,
  initialStepId = "step-1",
  timeline
}: {
  initialPlaying?: boolean;
  initialStepId?: string | null;
  timeline: AnimationTimeline;
}) => {
  const player = useTimelinePlayer({
    initialPlaying,
    initialStepId,
    timeline
  });

  return (
    <div>
      <span data-testid="active-step">{player.activeStepId ?? "none"}</span>
      <span data-testid="play-state">{player.isPlaying ? "playing" : "paused"}</span>
      <span data-testid="playhead">{Math.round(player.playheadMs)}</span>
    </div>
  );
};

describe("useTimelinePlayer", () => {
  let frameCallbacks: FrameRequestMap;
  let nextFrameId: number;

  const runFrame = (timestamp: number) => {
    const nextFrame = [...frameCallbacks.entries()].sort(([left], [right]) => left - right)[0];
    expect(nextFrame).toBeDefined();

    const [frameId, callback] = nextFrame;
    frameCallbacks.delete(frameId);

    act(() => {
      callback(timestamp);
    });
  };

  beforeEach(() => {
    frameCallbacks = new Map();
    nextFrameId = 0;

    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      nextFrameId += 1;
      frameCallbacks.set(nextFrameId, callback);
      return nextFrameId;
    });

    vi.stubGlobal("cancelAnimationFrame", (frameId: number) => {
      frameCallbacks.delete(frameId);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("advances by scheduled step duration and pauses at the end when not looping", () => {
    render(<TimelineHarness initialPlaying timeline={timelineFixture("none")} />);

    expect(screen.getByTestId("active-step")).toHaveTextContent("step-1");
    expect(screen.getByTestId("play-state")).toHaveTextContent("playing");

    runFrame(0);
    expect(screen.getByTestId("active-step")).toHaveTextContent("step-1");

    runFrame(300);
    expect(screen.getByTestId("active-step")).toHaveTextContent("step-1");

    runFrame(550);
    expect(screen.getByTestId("active-step")).toHaveTextContent("step-2");
    expect(screen.getByTestId("playhead")).toHaveTextContent("550");
    expect(screen.getByTestId("play-state")).toHaveTextContent("playing");

    runFrame(1001);
    expect(screen.getByTestId("active-step")).toHaveTextContent("step-2");
    expect(screen.getByTestId("play-state")).toHaveTextContent("paused");
  });

  it("wraps back to the first step when loop mode is repeat", () => {
    render(<TimelineHarness initialPlaying timeline={timelineFixture("repeat")} />);

    runFrame(0);
    runFrame(550);

    expect(screen.getByTestId("active-step")).toHaveTextContent("step-2");

    runFrame(1001);

    expect(screen.getByTestId("active-step")).toHaveTextContent("step-1");
    expect(screen.getByTestId("play-state")).toHaveTextContent("playing");
  });
});
