import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  addCloudService,
  createArchitectureDocument,
  type ArchitectureDocument
} from "../../domain/architecture";
import { createEmptyCanvasAnimationState } from "../timeline/canvasAnimationState";
import { CanvasEditor } from "./CanvasEditor";

const createCanvasDocument = (): ArchitectureDocument =>
  addCloudService(createArchitectureDocument("Canvas"), {
    serviceId: "aws-lambda",
    name: "Lambda",
    provider: "AWS",
    category: "Compute",
    position: { x: 120, y: 160 }
  });

describe("CanvasEditor", () => {
  it("pans the viewport in hand mode without dragging a node", () => {
    const onMoveNode = vi.fn();
    const { container } = render(
      <CanvasEditor
        animationState={createEmptyCanvasAnimationState()}
        document={createCanvasDocument()}
        interactionMode="pan"
        selectedElementIds={new Set()}
        selection={{ type: "none" }}
        snapToGrid={true}
        onAddAnnotation={vi.fn()}
        onAddGroup={vi.fn()}
        onDropGroup={vi.fn()}
        onDropService={vi.fn()}
        onInteractionEnd={vi.fn()}
        onInteractionStart={vi.fn()}
        onMoveAnnotation={vi.fn()}
        onMoveEdgeLabel={vi.fn()}
        onMoveGroup={vi.fn()}
        onMoveNode={onMoveNode}
        onMoveSelection={vi.fn()}
        onResizeGroup={vi.fn()}
        onResizeNode={vi.fn()}
        onSelect={vi.fn()}
        onSelectMany={vi.fn()}
        onSelectNode={vi.fn()}
        onLinkNodes={vi.fn()}
      />
    );

    const viewport = container.querySelector("section");

    expect(viewport).not.toBeNull();

    const canvasViewport = viewport as HTMLElement;
    canvasViewport.scrollLeft = 120;
    canvasViewport.scrollTop = 80;

    fireEvent.mouseDown(screen.getByText("Lambda"), {
      button: 0,
      clientX: 300,
      clientY: 200
    });
    fireEvent.mouseMove(canvasViewport, {
      clientX: 250,
      clientY: 150
    });

    expect(canvasViewport.scrollLeft).toBe(170);
    expect(canvasViewport.scrollTop).toBe(130);
    expect(onMoveNode).not.toHaveBeenCalled();
  });
});
