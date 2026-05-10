import { describe, expect, it } from "vitest";
import {
  addAnimationStep,
  addCloudService,
  addGroup,
  createArchitectureDocument,
  linkCloudServices
} from "../../domain/architecture";
import {
  buildCanvasAnimationState,
  buildCanvasAnimationStateAtPlayhead
} from "./canvasAnimationState";

describe("canvas animation state", () => {
  it("projects active step actions into renderable canvas state", () => {
    let document = createArchitectureDocument("Runtime");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
    document = addCloudService(document, {
      serviceId: "aws-s3",
      name: "S3",
      provider: "AWS",
      category: "Storage",
      position: { x: 420, y: 160 }
    });
    document = addGroup(document, {
      title: "Boundary",
      position: { x: 80, y: 80 },
      size: { width: 560, height: 260 },
      accent: "#2563eb"
    });
    document = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Object event"
    });
    document = addAnimationStep(document, {
      title: "Animate runtime",
      actions: [
        {
          type: "highlight",
          targetId: document.nodes[0].id,
          durationMs: 500
        },
        {
          type: "packet-flow",
          targetId: document.edges[0].id,
          targetType: "edge",
          durationMs: 500
        },
        {
          type: "hide-group",
          targetId: document.groups[0].id,
          targetType: "group",
          durationMs: 300
        },
        {
          type: "move-node",
          targetId: document.nodes[1].id,
          targetType: "node",
          position: { x: 620, y: 280 },
          durationMs: 800
        },
        {
          type: "pan-to",
          targetId: document.nodes[1].id,
          targetType: "node",
          durationMs: 500
        },
        {
          type: "zoom-to",
          targetId: "viewport",
          targetType: "viewport",
          position: { x: 300, y: 240 },
          zoom: 1.4,
          durationMs: 500
        }
      ]
    });

    const state = buildCanvasAnimationState(
      document,
      document.timeline.steps[0].id
    );

    expect(state.highlightedTargetIds.has(document.nodes[0].id)).toBe(true);
    expect(state.packetEdgeIds.has(document.edges[0].id)).toBe(true);
    expect(state.hiddenTargetIds.has(document.groups[0].id)).toBe(true);
    expect(state.nodePositions.get(document.nodes[1].id)).toEqual({
      x: 620,
      y: 280
    });
    expect(state.viewportPosition).toEqual({ x: 300, y: 240 });
    expect(state.viewportZoom).toBe(1.4);
  });

  it("applies transient and persistent actions according to the playhead", () => {
    let document = createArchitectureDocument("Scheduled runtime");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
    document = addAnimationStep(document, {
      title: "Ordered actions",
      actions: [
        {
          id: "highlight-action",
          type: "highlight",
          targetId: document.nodes[0].id,
          durationMs: 300
        },
        {
          id: "move-action",
          type: "move-node",
          targetId: document.nodes[0].id,
          targetType: "node",
          delayMs: 200,
          position: { x: 420, y: 260 },
          durationMs: 300
        }
      ]
    });

    const duringHighlight = buildCanvasAnimationStateAtPlayhead(document, 150);
    const afterMove = buildCanvasAnimationStateAtPlayhead(document, 850);

    expect(duringHighlight.highlightedTargetIds.has(document.nodes[0].id)).toBe(true);
    expect(duringHighlight.nodePositions.has(document.nodes[0].id)).toBe(false);
    expect(afterMove.highlightedTargetIds.has(document.nodes[0].id)).toBe(false);
    expect(afterMove.nodePositions.get(document.nodes[0].id)).toEqual({
      x: 420,
      y: 260
    });
  });
});
