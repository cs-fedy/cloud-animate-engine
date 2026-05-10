import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AnimationTimeline } from "../../domain/architecture";
import { TimelinePanel } from "./TimelinePanel";

const timeline = {
  loop: false,
  loopMode: "none",
  speed: 1,
  steps: [
    {
      id: "step-1",
      order: 1,
      title: "Receive request",
      actions: [
        {
          id: "action-1",
          type: "highlight",
          targetId: "node-1",
          targetType: "node",
          delayMs: 100,
          durationMs: 400
        },
        {
          id: "action-2",
          type: "show-edge",
          targetId: "edge-1",
          targetType: "edge",
          delayMs: 200,
          durationMs: 300
        }
      ]
    },
    {
      id: "step-2",
      order: 2,
      title: "Persist data",
      actions: [
        {
          id: "action-3",
          type: "show-node",
          targetId: "node-2",
          targetType: "node",
          durationMs: 500
        }
      ]
    }
  ]
} satisfies AnimationTimeline;

const renderTimeline = () => {
  const props = {
    activeStepId: "step-1",
    isPlaying: false,
    playheadMs: 350,
    timeline,
    onAddStep: vi.fn(),
    onDeleteStep: vi.fn(),
    onMoveStep: vi.fn(),
    onNextStep: vi.fn(),
    onPlayToggle: vi.fn(),
    onPreviousStep: vi.fn(),
    onRenameStep: vi.fn(),
    onSelectStep: vi.fn(),
    onSetLoopMode: vi.fn(),
    onSetSpeed: vi.fn()
  };

  render(<TimelinePanel {...props} />);

  return props;
};

describe("TimelinePanel", () => {
  it("renders an after-effects style timeline editor with ruler, playhead, and action layers", () => {
    renderTimeline();

    expect(
      screen.getByRole("region", { name: /timeline editor/i })
    ).toBeInTheDocument();
    expect(screen.getByText("00:00.350")).toBeInTheDocument();
    expect(screen.getByText("00:01.500")).toBeInTheDocument();
    expect(screen.getByText("highlight")).toBeInTheDocument();
    expect(screen.getByText("show-edge")).toBeInTheDocument();
    expect(screen.getByText("show-node")).toBeInTheDocument();
  });

  it("selects a step when its layer row is clicked", () => {
    const props = renderTimeline();

    fireEvent.click(screen.getByRole("button", { name: /select persist data/i }));

    expect(props.onSelectStep).toHaveBeenCalledWith("step-2");
  });
});
