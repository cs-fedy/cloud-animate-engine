import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const brokenImport = JSON.stringify({
  id: "architecture-1",
  title: "Broken import",
  updatedAt: "2026-05-09T00:00:00.000Z",
  nodes: [
    {
      id: "node-1",
      serviceId: "aws-lambda",
      label: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 },
      size: { width: 170, height: 86 },
      accent: "#ff9900"
    }
  ],
  edges: [
    {
      id: "edge-1",
      sourceId: "node-1",
      targetId: "missing-node",
      label: "Broken link",
      style: "solid",
      direction: "forward",
      metadata: {}
    }
  ],
  groups: [],
  annotations: [],
  timeline: {
    loop: true,
    speed: 1,
    steps: []
  }
});

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows selection status and clears the current selection", () => {
    render(<App />);

    expect(screen.getAllByText(/no selection/i)).toHaveLength(2);

    fireEvent.click(screen.getByText("AWS production account"));

    expect(screen.getAllByText(/1 selected/i)).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: /clear selection/i }));

    expect(screen.getAllByText(/no selection/i)).toHaveLength(2);
  });

  it("surfaces descriptive import validation errors", async () => {
    const { container } = render(<App />);
    const input = container.querySelector('input[type="file"]');

    expect(input).not.toBeNull();

    const file = {
      name: "broken-architecture.json",
      text: async () => brokenImport,
      type: "application/json"
    } as File;

    Object.defineProperty(input, "files", {
      configurable: true,
      value: [file]
    });

    fireEvent.change(input as HTMLInputElement);

    expect(
      await screen.findByText(
        'Edge "edge-1" references an unknown target node "missing-node".'
      )
    ).toBeInTheDocument();
  });

  it("updates the autosave status and surfaces storage errors", () => {
    vi.useFakeTimers();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Quota exceeded");
    });

    render(<App />);

    expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(900);
    });

    expect(screen.getByText(/save failed/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Unable to save project in this browser: Quota exceeded\./i)
    ).toBeInTheDocument();
  });
});
