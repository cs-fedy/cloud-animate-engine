import { beforeEach, describe, expect, it, vi } from "vitest";
import { createArchitectureDocument } from "../../domain/architecture";
import { loadProject, saveProject } from "./localProjectStorage";

const storageKey = "cloud-architecture-animator.document";

describe("localProjectStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("saves and loads a project successfully", () => {
    const document = createArchitectureDocument("Stored project");

    expect(saveProject(document)).toEqual({ ok: true });

    const loaded = loadProject();

    expect(loaded.ok).toBe(true);

    if (loaded.ok) {
      expect(loaded.document?.title).toBe("Stored project");
    }
  });

  it("returns a descriptive save error when localStorage throws", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Quota exceeded");
    });

    const result = saveProject(createArchitectureDocument("Broken save"));

    expect(result).toEqual({
      ok: false,
      error: "Unable to save project in this browser: Quota exceeded."
    });
  });

  it("returns a descriptive load error when the saved document is invalid", () => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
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
      })
    );

    expect(loadProject()).toEqual({
      ok: false,
      error:
        'Unable to load the saved project from this browser: Edge "edge-1" references an unknown target node "missing-node".'
    });
  });
});
