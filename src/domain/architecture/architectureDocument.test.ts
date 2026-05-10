import { describe, expect, it } from "vitest";
import {
  addAnimationStep,
  addAnnotation,
  addGroup,
  addCloudService,
  alignArchitectureSelection,
  createArchitectureDocument,
  deleteArchitectureElement,
  deserializeArchitectureDocument,
  distributeArchitectureSelection,
  duplicateArchitectureSelection,
  serializeArchitectureDocument,
  linkCloudServices,
  moveAnnotation,
  moveGroup,
  resizeGroup,
  moveArchitectureSelection,
  moveEdgeLabel,
  resizeCloudService,
  reorderGroup,
  setTimelineLoopMode,
  setTimelineLoop,
  updateDocumentTitle,
  updateEdge,
  updateGroup
} from "./architectureDocument";

describe("architecture document", () => {
  it("adds cloud services with deterministic position and metadata", () => {
    const document = createArchitectureDocument("Launch architecture");

    const updated = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });

    expect(updated.nodes).toHaveLength(1);
    expect(updated.nodes[0]).toMatchObject({
      serviceId: "aws-lambda",
      label: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
  });

  it("links existing services and rejects unknown endpoints", () => {
    const document = addCloudService(
      addCloudService(createArchitectureDocument("Flow"), {
        serviceId: "aws-lambda",
        name: "Lambda",
        provider: "AWS",
        category: "Compute",
        position: { x: 120, y: 160 }
      }),
      {
        serviceId: "aws-s3",
        name: "S3 Bucket",
        provider: "AWS",
        category: "Storage",
        position: { x: 360, y: 160 }
      }
    );

    const linked = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Object event"
    });

    expect(linked.edges).toHaveLength(1);
    expect(linked.edges[0]).toMatchObject({
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Object event"
    });

    expect(() =>
      linkCloudServices(document, {
        sourceId: "missing",
        targetId: document.nodes[1].id,
        label: "Invalid"
      })
    ).toThrow("Cannot link unknown architecture nodes.");
  });

  it("adds annotations and timeline steps targeting existing elements", () => {
    const document = addCloudService(createArchitectureDocument("Animated flow"), {
      serviceId: "aws-api-gateway",
      name: "API Gateway",
      provider: "AWS",
      category: "Networking",
      position: { x: 120, y: 160 }
    });

    const annotated = addAnnotation(document, {
      text: "Public entrypoint",
      position: { x: 92, y: 82 },
      targetId: document.nodes[0].id
    });

    const withStep = addAnimationStep(annotated, {
      title: "Expose the API",
      actions: [
        {
          type: "highlight",
          targetId: document.nodes[0].id,
          durationMs: 900
        },
        {
          type: "show-annotation",
          targetId: annotated.annotations[0].id,
          durationMs: 500
        }
      ]
    });

    expect(withStep.annotations[0]).toMatchObject({
      text: "Public entrypoint",
      targetId: document.nodes[0].id
    });
    expect(withStep.timeline.steps).toHaveLength(1);
    expect(withStep.timeline.steps[0]).toMatchObject({
      order: 1,
      title: "Expose the API"
    });
    expect(withStep.timeline.steps[0].actions[0]).toMatchObject({
      targetId: document.nodes[0].id,
      targetType: "node",
      delayMs: 0,
      easing: "linear"
    });
    expect(withStep.timeline.steps[0].actions[0].id).toBeTruthy();
  });

  it("adds architecture groups as animatable boundaries", () => {
    const document = createArchitectureDocument("Network layout");

    const grouped = addGroup(document, {
      title: "Production VPC",
      position: { x: 80, y: 80 },
      size: { width: 520, height: 320 },
      accent: "#2563eb"
    });

    const animated = addAnimationStep(grouped, {
      title: "Reveal network boundary",
      actions: [
        {
          type: "show-group",
          targetId: grouped.groups[0].id,
          durationMs: 700
        }
      ]
    });

    expect(animated.groups[0]).toMatchObject({
      title: "Production VPC",
      size: { width: 520, height: 320 }
    });
    expect(animated.timeline.steps[0].actions[0].type).toBe("show-group");
  });

  it("serializes and deserializes architecture documents", () => {
    const document = addGroup(createArchitectureDocument("Serializable"), {
      title: "Region",
      position: { x: 50, y: 70 },
      size: { width: 400, height: 260 },
      accent: "#16a34a"
    });

    const serialized = serializeArchitectureDocument(document);
    const deserialized = deserializeArchitectureDocument(serialized);

    expect(deserialized).toEqual(document);
  });

  it("normalizes legacy timeline loop metadata during deserialization", () => {
    const deserialized = deserializeArchitectureDocument(
      JSON.stringify({
        id: "architecture-1",
        title: "Legacy timeline",
        nodes: [
          {
            id: "node-1",
            serviceId: "aws-lambda",
            label: "Lambda",
            provider: "AWS",
            category: "Compute",
            position: { x: 100, y: 120 },
            size: { width: 170, height: 86 },
            accent: "#ff9900"
          }
        ],
        edges: [],
        groups: [],
        annotations: [],
        timeline: {
          loop: true,
          speed: 1,
          steps: [
            {
              id: "step-1",
              order: 99,
              title: "Legacy step",
              actions: [
                {
                  type: "highlight",
                  targetId: "node-1",
                  durationMs: 800
                }
              ]
            }
          ]
        },
        updatedAt: "2026-05-09T00:00:00.000Z"
      })
    );

    expect(deserialized.timeline.loop).toBe(true);
    expect(deserialized.timeline.loopMode).toBe("repeat");
    expect(deserialized.timeline.steps[0].order).toBe(1);
    expect(deserialized.timeline.steps[0].actions[0]).toMatchObject({
      targetId: "node-1",
      targetType: "node",
      delayMs: 0,
      easing: "linear",
      durationMs: 800
    });
    expect(deserialized.timeline.steps[0].actions[0].id).toBeTruthy();
  });

  it("keeps loopMode aligned when toggling loop", () => {
    const document = setTimelineLoop(createArchitectureDocument("Loop mode"), true);
    const updated = setTimelineLoop(document, false);

    expect(document.timeline.loopMode).toBe("repeat");
    expect(updated.timeline.loopMode).toBe("none");
  });

  it("supports viewport actions when creating animation steps", () => {
    const document = setTimelineLoopMode(
      addAnimationStep(createArchitectureDocument("Viewport animation"), {
        title: "Focus region",
        actions: [
          {
            type: "pan-to",
            targetId: "viewport",
            targetType: "viewport",
            position: { x: 320, y: 240 },
            durationMs: 500
          },
          {
            type: "zoom-to",
            targetId: "viewport",
            targetType: "viewport",
            zoom: 1.5,
            durationMs: 500
          }
        ]
      }),
      "ping-pong"
    );

    expect(document.timeline.loop).toBe(true);
    expect(document.timeline.loopMode).toBe("ping-pong");
    expect(document.timeline.steps[0].actions[0]).toMatchObject({
      targetId: "viewport",
      targetType: "viewport",
      position: { x: 320, y: 240 }
    });
    expect(document.timeline.steps[0].actions[1]).toMatchObject({
      targetType: "viewport",
      zoom: 1.5
    });
  });

  it("deletes selected nodes with dependent edges and timeline actions", () => {
    const document = addCloudService(
      addCloudService(createArchitectureDocument("Delete flow"), {
        serviceId: "aws-lambda",
        name: "Lambda",
        provider: "AWS",
        category: "Compute",
        position: { x: 120, y: 160 }
      }),
      {
        serviceId: "aws-s3",
        name: "S3 Bucket",
        provider: "AWS",
        category: "Storage",
        position: { x: 360, y: 160 }
      }
    );
    const linked = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Object event"
    });
    const animated = addAnimationStep(linked, {
      title: "Highlight storage",
      actions: [
        { type: "highlight", targetId: document.nodes[1].id, durationMs: 500 },
        { type: "show-edge", targetId: linked.edges[0].id, durationMs: 500 }
      ]
    });

    const updated = deleteArchitectureElement(animated, {
      type: "node",
      id: document.nodes[1].id
    });

    expect(updated.nodes).toHaveLength(1);
    expect(updated.edges).toHaveLength(0);
    expect(updated.timeline.steps[0].actions).toHaveLength(0);
  });

  it("updates project title and moves canvas elements", () => {
    let document = createArchitectureDocument("Draft");
    document = addGroup(document, {
      title: "Region",
      position: { x: 50, y: 70 },
      size: { width: 400, height: 260 },
      accent: "#16a34a"
    });
    document = addAnnotation(document, {
      text: "Latency-sensitive path",
      position: { x: 120, y: 140 }
    });

    const updated = moveAnnotation(
      moveGroup(
        resizeGroup(updateDocumentTitle(document, "Production topology"), document.groups[0].id, {
          width: 640,
          height: 360
        }),
        document.groups[0].id,
        { x: 80, y: 90 }
      ),
      document.annotations[0].id,
      { x: 200, y: 240 }
    );

    expect(updated.title).toBe("Production topology");
    expect(updated.groups[0]).toMatchObject({
      position: { x: 80, y: 90 },
      size: { width: 640, height: 360 }
    });
    expect(updated.annotations[0].position).toEqual({ x: 200, y: 240 });
  });

  it("updates group title and color", () => {
    const document = addGroup(createArchitectureDocument("Groups"), {
      title: "VPC",
      position: { x: 50, y: 70 },
      size: { width: 400, height: 260 },
      accent: "#16a34a"
    });

    const updated = updateGroup(document, document.groups[0].id, {
      title: "Private subnet",
      accent: "#7c3aed"
    });

    expect(updated.groups[0]).toMatchObject({
      title: "Private subnet",
      accent: "#7c3aed"
    });
  });

  it("duplicates selected nodes, annotations, and groups with an offset", () => {
    let document = createArchitectureDocument("Duplicate");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
    document = addAnnotation(document, {
      text: "Note",
      position: { x: 240, y: 260 },
      targetId: document.nodes[0].id
    });
    document = addGroup(document, {
      title: "VPC",
      position: { x: 40, y: 60 },
      size: { width: 300, height: 240 },
      accent: "#2563eb"
    });

    const updated = duplicateArchitectureSelection(document, [
      { type: "node", id: document.nodes[0].id },
      { type: "annotation", id: document.annotations[0].id },
      { type: "group", id: document.groups[0].id }
    ]);

    expect(updated.nodes).toHaveLength(2);
    expect(updated.nodes[1]).toMatchObject({
      label: "Lambda copy",
      position: { x: 152, y: 192 }
    });
    expect(updated.annotations).toHaveLength(2);
    expect(updated.annotations[1]).toMatchObject({
      text: "Note",
      position: { x: 272, y: 292 }
    });
    expect(updated.groups).toHaveLength(2);
    expect(updated.groups[1]).toMatchObject({
      title: "VPC copy",
      position: { x: 72, y: 92 }
    });
  });

  it("updates edge style and metadata", () => {
    const document = addCloudService(
      addCloudService(createArchitectureDocument("Edge styles"), {
        serviceId: "aws-lambda",
        name: "Lambda",
        provider: "AWS",
        category: "Compute",
        position: { x: 120, y: 160 }
      }),
      {
        serviceId: "aws-s3",
        name: "S3",
        provider: "AWS",
        category: "Storage",
        position: { x: 360, y: 160 }
      }
    );
    const linked = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Upload"
    });

    const updated = updateEdge(linked, linked.edges[0].id, {
      label: "HTTPS upload",
      style: "secure",
      direction: "bidirectional",
      metadata: {
        protocol: "HTTPS",
        port: "443",
        payload: "Object"
      }
    });

    expect(updated.edges[0]).toMatchObject({
      label: "HTTPS upload",
      style: "secure",
      direction: "bidirectional",
      metadata: {
        protocol: "HTTPS",
        port: "443",
        payload: "Object"
      }
    });
  });

  it("moves a mixed selection by a delta", () => {
    let document = createArchitectureDocument("Move selected");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
    document = addAnnotation(document, {
      text: "Note",
      position: { x: 240, y: 260 }
    });
    document = addGroup(document, {
      title: "Boundary",
      position: { x: 40, y: 60 },
      size: { width: 300, height: 240 },
      accent: "#2563eb"
    });

    const updated = moveArchitectureSelection(
      document,
      [
        { type: "node", id: document.nodes[0].id },
        { type: "annotation", id: document.annotations[0].id },
        { type: "group", id: document.groups[0].id }
      ],
      { x: 24, y: -48 }
    );

    expect(updated.nodes[0].position).toEqual({ x: 144, y: 112 });
    expect(updated.annotations[0].position).toEqual({ x: 264, y: 212 });
    expect(updated.groups[0].position).toEqual({ x: 64, y: 12 });
  });

  it("reorders groups for layering", () => {
    let document = createArchitectureDocument("Layering");
    document = addGroup(document, {
      title: "Back",
      position: { x: 0, y: 0 },
      size: { width: 200, height: 160 },
      accent: "#2563eb"
    });
    document = addGroup(document, {
      title: "Front",
      position: { x: 20, y: 20 },
      size: { width: 200, height: 160 },
      accent: "#7c3aed"
    });

    const sentBackward = reorderGroup(document, document.groups[1].id, "backward");
    const broughtForward = reorderGroup(
      sentBackward,
      sentBackward.groups[0].id,
      "forward"
    );

    expect(sentBackward.groups.map((group) => group.title)).toEqual([
      "Front",
      "Back"
    ]);
    expect(broughtForward.groups.map((group) => group.title)).toEqual([
      "Back",
      "Front"
    ]);
  });

  it("resizes cloud services with minimum dimensions", () => {
    const document = addCloudService(createArchitectureDocument("Resize node"), {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });

    const updated = resizeCloudService(document, document.nodes[0].id, {
      width: 80,
      height: 40
    });

    expect(updated.nodes[0].size).toEqual({ width: 140, height: 72 });
  });

  it("moves edge labels independently from edge geometry", () => {
    const document = addCloudService(
      addCloudService(createArchitectureDocument("Label move"), {
        serviceId: "aws-lambda",
        name: "Lambda",
        provider: "AWS",
        category: "Compute",
        position: { x: 120, y: 160 }
      }),
      {
        serviceId: "aws-s3",
        name: "S3",
        provider: "AWS",
        category: "Storage",
        position: { x: 360, y: 160 }
      }
    );
    const linked = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Upload"
    });

    const updated = moveEdgeLabel(linked, linked.edges[0].id, { x: 280, y: 90 });

    expect(updated.edges[0].labelPosition).toEqual({ x: 280, y: 90 });
  });

  it("aligns a mixed selection by left edge and vertical center", () => {
    let document = createArchitectureDocument("Align");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 160 }
    });
    document = addAnnotation(document, {
      text: "Note",
      position: { x: 240, y: 260 }
    });
    document = addGroup(document, {
      title: "Boundary",
      position: { x: 40, y: 60 },
      size: { width: 300, height: 240 },
      accent: "#2563eb"
    });

    const leftAligned = alignArchitectureSelection(
      document,
      [
        { type: "node", id: document.nodes[0].id },
        { type: "annotation", id: document.annotations[0].id },
        { type: "group", id: document.groups[0].id }
      ],
      "left"
    );
    const centerAligned = alignArchitectureSelection(
      leftAligned,
      [
        { type: "node", id: document.nodes[0].id },
        { type: "annotation", id: document.annotations[0].id },
        { type: "group", id: document.groups[0].id }
      ],
      "center-y"
    );

    expect(leftAligned.nodes[0].position.x).toBe(40);
    expect(leftAligned.annotations[0].position.x).toBe(40);
    expect(leftAligned.groups[0].position.x).toBe(40);
    expect(centerAligned.nodes[0].position.y + centerAligned.nodes[0].size.height / 2).toBe(192);
    expect(centerAligned.groups[0].position.y + centerAligned.groups[0].size.height / 2).toBe(192);
  });

  it("distributes a mixed selection horizontally and vertically", () => {
    let document = createArchitectureDocument("Distribute");
    document = addCloudService(document, {
      serviceId: "aws-lambda",
      name: "Lambda",
      provider: "AWS",
      category: "Compute",
      position: { x: 120, y: 60 }
    });
    document = addAnnotation(document, {
      text: "Note",
      position: { x: 500, y: 240 }
    });
    document = addGroup(document, {
      title: "Boundary",
      position: { x: 900, y: 520 },
      size: { width: 300, height: 240 },
      accent: "#2563eb"
    });

    const horizontal = distributeArchitectureSelection(
      document,
      [
        { type: "node", id: document.nodes[0].id },
        { type: "annotation", id: document.annotations[0].id },
        { type: "group", id: document.groups[0].id }
      ],
      "horizontal"
    );
    const vertical = distributeArchitectureSelection(
      horizontal,
      [
        { type: "node", id: horizontal.nodes[0].id },
        { type: "annotation", id: horizontal.annotations[0].id },
        { type: "group", id: horizontal.groups[0].id }
      ],
      "vertical"
    );

    expect(horizontal.nodes[0].position.x).toBe(120);
    expect(horizontal.annotations[0].position.x).toBe(510);
    expect(horizontal.groups[0].position.x).toBe(900);
    expect(vertical.nodes[0].position.y).toBe(60);
    expect(vertical.annotations[0].position.y).toBe(290);
    expect(vertical.groups[0].position.y).toBe(520);
  });

  it("rejects imports with invalid edge references using a descriptive error", () => {
    const serialized = JSON.stringify({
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

    expect(() => deserializeArchitectureDocument(serialized)).toThrow(
      'Edge "edge-1" references an unknown target node "missing-node".'
    );
  });
});
