import type {
  AddCloudServiceInput,
  AnimationAction,
  AnimationEasing,
  AnimationLoopMode,
  ArchitectureAnnotation,
  ArchitectureDocument,
  ArchitectureEdge,
  ArchitectureEdgeMarker,
  ArchitectureGroup,
  ArchitectureNode,
  ArchitectureSelection,
  CloudProvider,
  Point
} from "./types";

const providerAccents: Record<CloudProvider, string> = {
  AWS: "#ff9900",
  Azure: "#0078d4",
  GCP: "#34a853",
  Custom: "#8b5cf6"
};

let nextId = 1;

const createId = (prefix: string) => `${prefix}-${nextId++}`;

const touch = (document: ArchitectureDocument): ArchitectureDocument => ({
  ...document,
  updatedAt: new Date().toISOString()
});

const hasElement = (document: ArchitectureDocument, id: string) =>
  document.nodes.some((node) => node.id === id) ||
  document.edges.some((edge) => edge.id === id) ||
  document.groups.some((group) => group.id === id) ||
  document.annotations.some((annotation) => annotation.id === id);

const withTimelineActionsRemoved = (
  document: ArchitectureDocument,
  removedIds: Set<string>
): ArchitectureDocument => ({
  ...document,
  timeline: {
    ...document.timeline,
    steps: document.timeline.steps.map((step) => ({
      ...step,
      actions: step.actions.filter((action) => !removedIds.has(action.targetId))
    }))
  }
});

type AlignMode = "left" | "center-x" | "right" | "top" | "center-y" | "bottom";

type DistributeMode = "horizontal" | "vertical";

type ElementBounds = {
  id: string;
  type: "node" | "annotation" | "group";
  x: number;
  y: number;
  width: number;
  height: number;
};

const defaultActionEasing: AnimationEasing = "linear";

const inferActionTargetType = (action: AnimationAction) => {
  if (action.targetType) {
    return action.targetType;
  }

  if (action.type === "show-edge" || action.type === "hide-edge" || action.type === "packet-flow") {
    return "edge" as const;
  }

  if (action.type === "show-annotation" || action.type === "hide-annotation") {
    return "annotation" as const;
  }

  if (action.type === "show-group" || action.type === "hide-group") {
    return "group" as const;
  }

  if (action.type === "change-status") {
    return "node" as const;
  }

  if (action.type === "pan-to" || action.type === "zoom-to") {
    return action.targetId === "viewport" ? ("viewport" as const) : ("node" as const);
  }

  return "node" as const;
};

const normalizeAnimationAction = (action: AnimationAction): AnimationAction => ({
  ...action,
  id: action.id ?? createId("action"),
  targetType: inferActionTargetType(action),
  delayMs: action.delayMs ?? 0,
  easing: action.easing ?? defaultActionEasing
});

const normalizeTimelineStep = (
  step: ArchitectureDocument["timeline"]["steps"][number],
  index: number
) => ({
  ...step,
  order: index + 1,
  actions: step.actions.map(normalizeAnimationAction)
});

const annotationSize = {
  width: 224,
  height: 64
};

const boundsForSelection = (
  document: ArchitectureDocument,
  selections: ArchitectureSelection[]
): ElementBounds[] =>
  selections.flatMap((selection): ElementBounds[] => {
    if (selection.type === "node") {
      const node = document.nodes.find((item) => item.id === selection.id);

      if (!node) {
        return [];
      }

      return [
        {
          id: node.id,
          type: "node" as const,
          x: node.position.x,
          y: node.position.y,
          width: node.size.width,
          height: node.size.height
        }
      ];
    }

    if (selection.type === "annotation") {
      const annotation = document.annotations.find(
        (item) => item.id === selection.id
      );

      if (!annotation) {
        return [];
      }

      return [
        {
          id: annotation.id,
          type: "annotation" as const,
          x: annotation.position.x,
          y: annotation.position.y,
          width: annotationSize.width,
          height: annotationSize.height
        }
      ];
    }

    if (selection.type === "group") {
      const group = document.groups.find((item) => item.id === selection.id);

      if (!group) {
        return [];
      }

      return [
        {
          id: group.id,
          type: "group" as const,
          x: group.position.x,
          y: group.position.y,
          width: group.size.width,
          height: group.size.height
        }
      ];
    }

    return [];
  });

const validateArchitectureDocument = (document: ArchitectureDocument) => {
  if (!Array.isArray(document.nodes)) {
    throw new Error('Architecture import is missing a valid "nodes" array.');
  }

  if (!Array.isArray(document.edges)) {
    throw new Error('Architecture import is missing a valid "edges" array.');
  }

  if (!Array.isArray(document.groups)) {
    throw new Error('Architecture import is missing a valid "groups" array.');
  }

  if (!Array.isArray(document.annotations)) {
    throw new Error('Architecture import is missing a valid "annotations" array.');
  }

  if (
    !document.timeline ||
    !Array.isArray(document.timeline.steps)
  ) {
    throw new Error('Architecture import is missing a valid "timeline.steps" array.');
  }

  const nodeIds = new Set(document.nodes.map((node) => node.id));
  const validTargetIds = new Set<string>([
    ...nodeIds,
    ...document.edges.map((edge) => edge.id),
    ...document.groups.map((group) => group.id),
    ...document.annotations.map((annotation) => annotation.id)
  ]);

  for (const edge of document.edges) {
    if (!nodeIds.has(edge.sourceId)) {
      throw new Error(
        `Edge "${edge.id}" references an unknown source node "${edge.sourceId}".`
      );
    }

    if (!nodeIds.has(edge.targetId)) {
      throw new Error(
        `Edge "${edge.id}" references an unknown target node "${edge.targetId}".`
      );
    }
  }

  for (const annotation of document.annotations) {
    if (annotation.targetId && !validTargetIds.has(annotation.targetId)) {
      throw new Error(
        `Annotation "${annotation.id}" references an unknown target "${annotation.targetId}".`
      );
    }
  }

  for (const step of document.timeline.steps) {
    for (const action of step.actions) {
      if (action.targetType === "viewport") {
        continue;
      }

      if (!validTargetIds.has(action.targetId)) {
        throw new Error(
          `Timeline step "${step.id}" references an unknown action target "${action.targetId}".`
        );
      }
    }
  }
};

export const createArchitectureDocument = (
  title = "Untitled architecture"
): ArchitectureDocument => ({
  id: createId("architecture"),
  title,
  nodes: [],
  edges: [],
  groups: [],
  annotations: [],
  timeline: {
    loop: true,
    loopMode: "repeat",
    speed: 1,
    steps: []
  },
  updatedAt: new Date().toISOString()
});

export const updateDocumentTitle = (
  document: ArchitectureDocument,
  title: string
): ArchitectureDocument =>
  touch({
    ...document,
    title: title.trim() || "Untitled architecture"
  });

export const addCloudService = (
  document: ArchitectureDocument,
  input: AddCloudServiceInput
): ArchitectureDocument => {
  const node: ArchitectureNode = {
    id: createId("node"),
    serviceId: input.serviceId,
    label: input.name,
    provider: input.provider,
    category: input.category,
    position: input.position,
    size: { width: 170, height: 86 },
    accent: input.accent ?? providerAccents[input.provider],
    iconPath: input.iconPath
  };

  return touch({
    ...document,
    nodes: [...document.nodes, node]
  });
};

export const addGroup = (
  document: ArchitectureDocument,
  input: Omit<ArchitectureGroup, "id">
): ArchitectureDocument =>
  touch({
    ...document,
    groups: [
      ...document.groups,
      {
        id: createId("group"),
        ...input
      }
    ]
  });

export const updateGroup = (
  document: ArchitectureDocument,
  groupId: string,
  input: Pick<ArchitectureGroup, "title" | "accent" | "type" | "titlePosition">
): ArchitectureDocument =>
  touch({
    ...document,
    groups: document.groups.map((group) =>
      group.id === groupId ? { ...group, ...input } : group
    )
  });

export const moveGroup = (
  document: ArchitectureDocument,
  groupId: string,
  position: Point
): ArchitectureDocument =>
  touch({
    ...document,
    groups: document.groups.map((group) =>
      group.id === groupId ? { ...group, position } : group
    )
  });

export const resizeGroup = (
  document: ArchitectureDocument,
  groupId: string,
  size: ArchitectureGroup["size"]
): ArchitectureDocument =>
  touch({
    ...document,
    groups: document.groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            size: {
              width: Math.max(220, size.width),
              height: Math.max(140, size.height)
            }
          }
        : group
    )
  });

export const reorderGroup = (
  document: ArchitectureDocument,
  groupId: string,
  direction: "forward" | "backward"
): ArchitectureDocument => {
  const index = document.groups.findIndex((group) => group.id === groupId);

  if (index === -1) {
    return document;
  }

  const nextIndex = direction === "forward" ? index + 1 : index - 1;

  if (nextIndex < 0 || nextIndex >= document.groups.length) {
    return document;
  }

  const groups = [...document.groups];
  const [group] = groups.splice(index, 1);
  groups.splice(nextIndex, 0, group);

  return touch({
    ...document,
    groups
  });
};

export const moveCloudService = (
  document: ArchitectureDocument,
  nodeId: string,
  position: Point
): ArchitectureDocument => {
  const node = document.nodes.find((n) => n.id === nodeId);
  if (!node) return document;

  const oldPosition = node.position;
  const containingGroups = document.groups.filter(
    (g) =>
      oldPosition.x >= g.position.x &&
      oldPosition.y >= g.position.y &&
      oldPosition.x + node.size.width <= g.position.x + g.size.width &&
      oldPosition.y + node.size.height <= g.position.y + g.size.height
  );

  let newGroups = [...document.groups];
  if (containingGroups.length > 0) {
    const pad = 20;
    const nodeRight = position.x + node.size.width;
    const nodeBottom = position.y + node.size.height;

    for (const group of containingGroups) {
      let newX = group.position.x;
      let newY = group.position.y;
      let newRight = group.position.x + group.size.width;
      let newBottom = group.position.y + group.size.height;
      let changed = false;

      if (position.x < group.position.x + pad) {
        newX = position.x - pad;
        changed = true;
      }
      if (position.y < group.position.y + pad + 30) {
        newY = position.y - pad - 30;
        changed = true;
      }
      if (nodeRight > newRight - pad) {
        newRight = nodeRight + pad;
        changed = true;
      }
      if (nodeBottom > newBottom - pad) {
        newBottom = nodeBottom + pad;
        changed = true;
      }

      if (changed) {
        newGroups = newGroups.map((g) =>
          g.id === group.id
            ? {
                ...g,
                position: { x: newX, y: newY },
                size: { width: newRight - newX, height: newBottom - newY }
              }
            : g
        );
      }
    }
  }

  return touch({
    ...document,
    nodes: document.nodes.map((n) =>
      n.id === nodeId ? { ...n, position } : n
    ),
    groups: newGroups
  });
};

export const resizeCloudService = (
  document: ArchitectureDocument,
  nodeId: string,
  size: ArchitectureNode["size"]
): ArchitectureDocument =>
  touch({
    ...document,
    nodes: document.nodes.map((node) =>
      node.id === nodeId
        ? {
            ...node,
            size: {
              width: Math.max(140, size.width),
              height: Math.max(72, size.height)
            }
          }
        : node
    )
  });

export const updateCloudServiceLabel = (
  document: ArchitectureDocument,
  nodeId: string,
  label: string
): ArchitectureDocument =>
  touch({
    ...document,
    nodes: document.nodes.map((node) =>
      node.id === nodeId ? { ...node, label } : node
    )
  });

export const updateCloudServiceStatus = (
  document: ArchitectureDocument,
  nodeId: string,
  status: ArchitectureNode["status"]
): ArchitectureDocument =>
  touch({
    ...document,
    nodes: document.nodes.map((node) =>
      node.id === nodeId ? { ...node, status } : node
    )
  });

export const linkCloudServices = (
  document: ArchitectureDocument,
  input: Pick<ArchitectureEdge, "sourceId" | "targetId" | "label"> & {
    style?: ArchitectureEdge["style"];
  }
): ArchitectureDocument => {
  const hasSource = document.nodes.some((node) => node.id === input.sourceId);
  const hasTarget = document.nodes.some((node) => node.id === input.targetId);

  if (!hasSource || !hasTarget) {
    throw new Error("Cannot link unknown architecture nodes.");
  }

  const edge: ArchitectureEdge = {
    id: createId("edge"),
    sourceId: input.sourceId,
    targetId: input.targetId,
    label: input.label,
    style: input.style ?? "solid",
    markerStart: "none",
    markerEnd: "arrow",
    metadata: {}
  };

  return touch({
    ...document,
    edges: [...document.edges, edge]
  });
};

export const updateEdgeLabel = (
  document: ArchitectureDocument,
  edgeId: string,
  label: string
): ArchitectureDocument =>
  touch({
    ...document,
    edges: document.edges.map((edge) =>
      edge.id === edgeId ? { ...edge, label } : edge
    )
  });

export const updateEdge = (
  document: ArchitectureDocument,
  edgeId: string,
  input: Pick<ArchitectureEdge, "label" | "style" | "markerStart" | "markerEnd" | "metadata">
): ArchitectureDocument =>
  touch({
    ...document,
    edges: document.edges.map((edge) =>
      edge.id === edgeId
        ? {
            ...edge,
            ...input
          }
        : edge
    )
  });

export const moveEdgeLabel = (
  document: ArchitectureDocument,
  edgeId: string,
  labelPosition: Point
): ArchitectureDocument =>
  touch({
    ...document,
    edges: document.edges.map((edge) =>
      edge.id === edgeId ? { ...edge, labelPosition } : edge
    )
  });

export const addAnnotation = (
  document: ArchitectureDocument,
  input: Omit<ArchitectureAnnotation, "id">
): ArchitectureDocument => {
  if (input.targetId && !hasElement(document, input.targetId)) {
    throw new Error("Cannot annotate an unknown architecture element.");
  }

  return touch({
    ...document,
    annotations: [
      ...document.annotations,
      {
        id: createId("annotation"),
        ...input
      }
    ]
  });
};

export const updateAnnotationText = (
  document: ArchitectureDocument,
  annotationId: string,
  text: string
): ArchitectureDocument =>
  touch({
    ...document,
    annotations: document.annotations.map((annotation) =>
      annotation.id === annotationId ? { ...annotation, text } : annotation
    )
  });

export const moveAnnotation = (
  document: ArchitectureDocument,
  annotationId: string,
  position: Point
): ArchitectureDocument =>
  touch({
    ...document,
    annotations: document.annotations.map((annotation) =>
      annotation.id === annotationId ? { ...annotation, position } : annotation
    )
  });

export const addAnimationStep = (
  document: ArchitectureDocument,
  input: { title: string; actions: AnimationAction[] }
): ArchitectureDocument => {
  const actions = input.actions.map(normalizeAnimationAction);
  const hasUnknownTarget = actions.some(
    (action) =>
      action.targetType !== "viewport" && !hasElement(document, action.targetId)
  );

  if (hasUnknownTarget) {
    throw new Error("Cannot animate an unknown architecture element.");
  }

  return touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: [
        ...document.timeline.steps,
        {
          id: createId("step"),
          order: document.timeline.steps.length + 1,
          title: input.title,
          actions
        }
      ].map(normalizeTimelineStep)
    }
  });
};

export const renameAnimationStep = (
  document: ArchitectureDocument,
  stepId: string,
  title: string
): ArchitectureDocument =>
  touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: document.timeline.steps.map((step, index) =>
        step.id === stepId
          ? normalizeTimelineStep(
              {
                ...step,
                title: title.trim() || "Untitled step"
              },
              index
            )
          : normalizeTimelineStep(step, index)
      )
    }
  });

export const deleteAnimationStep = (
  document: ArchitectureDocument,
  stepId: string
): ArchitectureDocument =>
  touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: document.timeline.steps
        .filter((step) => step.id !== stepId)
        .map(normalizeTimelineStep)
    }
  });

export const reorderAnimationStep = (
  document: ArchitectureDocument,
  stepId: string,
  direction: "forward" | "backward"
): ArchitectureDocument => {
  const index = document.timeline.steps.findIndex((step) => step.id === stepId);

  if (index === -1) {
    return document;
  }

  const nextIndex = direction === "forward" ? index + 1 : index - 1;

  if (nextIndex < 0 || nextIndex >= document.timeline.steps.length) {
    return document;
  }

  const steps = [...document.timeline.steps];
  const [step] = steps.splice(index, 1);
  steps.splice(nextIndex, 0, step);

  return touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: steps.map(normalizeTimelineStep)
    }
  });
};

export const addActionToAnimationStep = (
  document: ArchitectureDocument,
  stepId: string,
  action: AnimationAction
): ArchitectureDocument => {
  const normalizedAction = normalizeAnimationAction(action);

  if (
    normalizedAction.targetType !== "viewport" &&
    !hasElement(document, normalizedAction.targetId)
  ) {
    throw new Error("Cannot animate an unknown architecture element.");
  }

  return touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: document.timeline.steps.map((step, index) =>
        step.id === stepId
          ? normalizeTimelineStep(
              {
                ...step,
                actions: [...step.actions, normalizedAction]
              },
              index
            )
          : normalizeTimelineStep(step, index)
      )
    }
  });
};

export const updateAnimationStepAction = (
  document: ArchitectureDocument,
  stepId: string,
  actionId: string,
  input: Partial<Omit<AnimationAction, "id">>
): ArchitectureDocument => {
  const step = document.timeline.steps.find((item) => item.id === stepId);
  const action = step?.actions.find((item) => item.id === actionId);

  if (!step || !action) {
    return document;
  }

  const nextAction = normalizeAnimationAction({
    ...action,
    ...input
  });

  if (nextAction.targetType !== "viewport" && !hasElement(document, nextAction.targetId)) {
    throw new Error("Cannot animate an unknown architecture element.");
  }

  return touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: document.timeline.steps.map((currentStep, index) =>
        currentStep.id === stepId
          ? normalizeTimelineStep(
              {
                ...currentStep,
                actions: currentStep.actions.map((currentAction) =>
                  currentAction.id === actionId ? nextAction : currentAction
                )
              },
              index
            )
          : normalizeTimelineStep(currentStep, index)
      )
    }
  });
};

export const deleteAnimationStepAction = (
  document: ArchitectureDocument,
  stepId: string,
  actionId: string
): ArchitectureDocument =>
  touch({
    ...document,
    timeline: {
      ...document.timeline,
      steps: document.timeline.steps.map((step, index) =>
        step.id === stepId
          ? normalizeTimelineStep(
              {
                ...step,
                actions: step.actions.filter((action) => action.id !== actionId)
              },
              index
            )
          : normalizeTimelineStep(step, index)
      )
    }
  });

export const setTimelineLoopMode = (
  document: ArchitectureDocument,
  loopMode: AnimationLoopMode
): ArchitectureDocument =>
  touch({
    ...document,
    timeline: {
      ...document.timeline,
      loop: loopMode !== "none",
      loopMode
    }
  });

export const setTimelineLoop = (
  document: ArchitectureDocument,
  loop: boolean
): ArchitectureDocument =>
  setTimelineLoopMode(document, loop ? "repeat" : "none");

export const setTimelineSpeed = (
  document: ArchitectureDocument,
  speed: number
): ArchitectureDocument =>
  touch({
    ...document,
    timeline: {
      ...document.timeline,
      speed
    }
  });

export const deleteArchitectureElement = (
  document: ArchitectureDocument,
  selection: ArchitectureSelection
): ArchitectureDocument => {
  if (selection.type === "node") {
    const removedEdges = document.edges.filter(
      (edge) => edge.sourceId === selection.id || edge.targetId === selection.id
    );
    const removedAnnotations = document.annotations.filter(
      (annotation) => annotation.targetId === selection.id
    );
    const removedIds = new Set([
      selection.id,
      ...removedEdges.map((edge) => edge.id),
      ...removedAnnotations.map((annotation) => annotation.id)
    ]);

    return touch(
      withTimelineActionsRemoved(
        {
          ...document,
          nodes: document.nodes.filter((node) => node.id !== selection.id),
          edges: document.edges.filter((edge) => !removedIds.has(edge.id)),
          annotations: document.annotations.filter(
            (annotation) => !removedIds.has(annotation.id)
          )
        },
        removedIds
      )
    );
  }

  const removedIds = new Set([selection.id]);

  return touch(
    withTimelineActionsRemoved(
      {
        ...document,
        edges:
          selection.type === "edge"
            ? document.edges.filter((edge) => edge.id !== selection.id)
            : document.edges,
        groups:
          selection.type === "group"
            ? document.groups.filter((group) => group.id !== selection.id)
            : document.groups,
        annotations:
          selection.type === "annotation"
            ? document.annotations.filter(
                (annotation) => annotation.id !== selection.id
              )
            : document.annotations
      },
      removedIds
    )
  );
};

export const duplicateArchitectureSelection = (
  document: ArchitectureDocument,
  selections: ArchitectureSelection[],
  offset: Point = { x: 32, y: 32 }
): ArchitectureDocument => {
  const nodeIds = new Set(
    selections
      .filter((selection) => selection.type === "node")
      .map((selection) => selection.id)
  );
  const annotationIds = new Set(
    selections
      .filter((selection) => selection.type === "annotation")
      .map((selection) => selection.id)
  );
  const groupIds = new Set(
    selections
      .filter((selection) => selection.type === "group")
      .map((selection) => selection.id)
  );

  const nodeIdMap = new Map<string, string>();

  const nodes = document.nodes
    .filter((node) => nodeIds.has(node.id))
    .map((node) => {
      const id = createId("node");
      nodeIdMap.set(node.id, id);

      return {
        ...node,
        id,
        label: `${node.label} copy`,
        size: node.size,
        position: {
          x: node.position.x + offset.x,
          y: node.position.y + offset.y
        }
      };
    });

  const annotations = document.annotations
    .filter((annotation) => annotationIds.has(annotation.id))
    .map((annotation) => ({
      ...annotation,
      id: createId("annotation"),
      targetId: annotation.targetId
        ? nodeIdMap.get(annotation.targetId) ?? annotation.targetId
        : undefined,
      position: {
        x: annotation.position.x + offset.x,
        y: annotation.position.y + offset.y
      }
    }));

  const groups = document.groups
    .filter((group) => groupIds.has(group.id))
    .map((group) => ({
      ...group,
      id: createId("group"),
      title: `${group.title} copy`,
      position: {
        x: group.position.x + offset.x,
        y: group.position.y + offset.y
      }
    }));

  const edges = document.edges
    .filter((edge) => nodeIdMap.has(edge.sourceId) && nodeIdMap.has(edge.targetId))
    .map((edge) => ({
      ...edge,
      id: createId("edge"),
      sourceId: nodeIdMap.get(edge.sourceId)!,
      targetId: nodeIdMap.get(edge.targetId)!
    }));

  return touch({
    ...document,
    nodes: [...document.nodes, ...nodes],
    edges: [...document.edges, ...edges],
    groups: [...document.groups, ...groups],
    annotations: [...document.annotations, ...annotations]
  });
};

export const moveArchitectureSelection = (
  document: ArchitectureDocument,
  selections: ArchitectureSelection[],
  delta: Point
): ArchitectureDocument => {
  const nodeIds = new Set(
    selections
      .filter((selection) => selection.type === "node")
      .map((selection) => selection.id)
  );
  const annotationIds = new Set(
    selections
      .filter((selection) => selection.type === "annotation")
      .map((selection) => selection.id)
  );
  const groupIds = new Set(
    selections
      .filter((selection) => selection.type === "group")
      .map((selection) => selection.id)
  );

  let newGroups = document.groups.map((group) =>
    groupIds.has(group.id)
      ? {
          ...group,
          position: {
            x: group.position.x + delta.x,
            y: group.position.y + delta.y
          }
        }
      : group
  );

  const pad = 20;
  for (const nodeId of Array.from(nodeIds)) {
    const node = document.nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    const newPos = { x: node.position.x + delta.x, y: node.position.y + delta.y };

    for (const group of document.groups) {
      if (groupIds.has(group.id)) continue;

      const isInsideOld =
        node.position.x >= group.position.x &&
        node.position.y >= group.position.y &&
        node.position.x + node.size.width <= group.position.x + group.size.width &&
        node.position.y + node.size.height <= group.position.y + group.size.height;

      if (isInsideOld) {
        const currentGroupState = newGroups.find((g) => g.id === group.id)!;

        let newX = currentGroupState.position.x;
        let newY = currentGroupState.position.y;
        let newRight = currentGroupState.position.x + currentGroupState.size.width;
        let newBottom = currentGroupState.position.y + currentGroupState.size.height;
        let changed = false;

        const nodeRight = newPos.x + node.size.width;
        const nodeBottom = newPos.y + node.size.height;

        if (newPos.x < currentGroupState.position.x + pad) {
          newX = newPos.x - pad;
          changed = true;
        }
        if (newPos.y < currentGroupState.position.y + pad + 30) {
          newY = newPos.y - pad - 30;
          changed = true;
        }
        if (nodeRight > newRight - pad) {
          newRight = nodeRight + pad;
          changed = true;
        }
        if (nodeBottom > newBottom - pad) {
          newBottom = nodeBottom + pad;
          changed = true;
        }

        if (changed) {
          newGroups = newGroups.map((g) =>
            g.id === group.id
              ? {
                  ...g,
                  position: { x: newX, y: newY },
                  size: { width: newRight - newX, height: newBottom - newY }
                }
              : g
          );
        }
      }
    }
  }

  return touch({
    ...document,
    nodes: document.nodes.map((node) =>
      nodeIds.has(node.id)
        ? {
            ...node,
            position: {
              x: node.position.x + delta.x,
              y: node.position.y + delta.y
            }
          }
        : node
    ),
    annotations: document.annotations.map((annotation) =>
      annotationIds.has(annotation.id)
        ? {
            ...annotation,
            position: {
              x: annotation.position.x + delta.x,
              y: annotation.position.y + delta.y
            }
          }
        : annotation
    ),
    groups: newGroups
  });
};

export const alignArchitectureSelection = (
  document: ArchitectureDocument,
  selections: ArchitectureSelection[],
  mode: AlignMode
): ArchitectureDocument => {
  const bounds = boundsForSelection(document, selections);

  if (bounds.length === 0) {
    return document;
  }

  const target = (() => {
    if (mode === "left") {
      return Math.min(...bounds.map((item) => item.x));
    }

    if (mode === "right") {
      return Math.max(...bounds.map((item) => item.x + item.width));
    }

    if (mode === "top") {
      return Math.min(...bounds.map((item) => item.y));
    }

    if (mode === "bottom") {
      return Math.max(...bounds.map((item) => item.y + item.height));
    }

    if (mode === "center-x") {
      return (Math.min(...bounds.map((item) => item.x)) + Math.max(...bounds.map((item) => item.x + item.width))) / 2;
    }

    return (Math.min(...bounds.map((item) => item.y)) + Math.max(...bounds.map((item) => item.y + item.height))) / 2;
  })();

  const nextPositionFor = (item: ElementBounds): Point => {
    if (mode === "left") {
      return { x: target, y: item.y };
    }

    if (mode === "right") {
      return { x: target - item.width, y: item.y };
    }

    if (mode === "top") {
      return { x: item.x, y: target };
    }

    if (mode === "bottom") {
      return { x: item.x, y: target - item.height };
    }

    if (mode === "center-x") {
      return { x: target - item.width / 2, y: item.y };
    }

    return { x: item.x, y: target - item.height / 2 };
  };

  const positions = new Map(
    bounds.map((item) => [item.id, nextPositionFor(item)])
  );

  return touch({
    ...document,
    nodes: document.nodes.map((node) =>
      positions.has(node.id)
        ? {
            ...node,
            position: positions.get(node.id)!
          }
        : node
    ),
    annotations: document.annotations.map((annotation) =>
      positions.has(annotation.id)
        ? {
            ...annotation,
            position: positions.get(annotation.id)!
          }
        : annotation
    ),
    groups: document.groups.map((group) =>
      positions.has(group.id)
        ? {
            ...group,
            position: positions.get(group.id)!
          }
        : group
    )
  });
};

export const distributeArchitectureSelection = (
  document: ArchitectureDocument,
  selections: ArchitectureSelection[],
  mode: DistributeMode
): ArchitectureDocument => {
  const bounds = boundsForSelection(document, selections).sort((left, right) =>
    mode === "horizontal" ? left.x - right.x : left.y - right.y
  );

  if (bounds.length < 3) {
    return document;
  }

  const first = bounds[0];
  const last = bounds.at(-1)!;
  const step =
    mode === "horizontal"
      ? (last.x - first.x) / (bounds.length - 1)
      : (last.y - first.y) / (bounds.length - 1);

  const positions = new Map(
    bounds.map((item, index) => [
      item.id,
      mode === "horizontal"
        ? { x: Math.round(first.x + step * index), y: item.y }
        : { x: item.x, y: Math.round(first.y + step * index) }
    ])
  );

  return touch({
    ...document,
    nodes: document.nodes.map((node) =>
      positions.has(node.id)
        ? {
            ...node,
            position: positions.get(node.id)!
          }
        : node
    ),
    annotations: document.annotations.map((annotation) =>
      positions.has(annotation.id)
        ? {
            ...annotation,
            position: positions.get(annotation.id)!
          }
        : annotation
    ),
    groups: document.groups.map((group) =>
      positions.has(group.id)
        ? {
            ...group,
            position: positions.get(group.id)!
          }
        : group
    )
  });
};

export const serializeArchitectureDocument = (
  document: ArchitectureDocument
): string => JSON.stringify(document, null, 2);

export const deserializeArchitectureDocument = (
  serialized: string
): ArchitectureDocument => {
  const parsed = JSON.parse(serialized) as ArchitectureDocument;

  const normalized = {
    ...parsed,
    groups: parsed.groups ?? [],
    annotations: parsed.annotations ?? [],
    timeline: {
      loop: parsed.timeline?.loop ?? true,
      loopMode:
        parsed.timeline?.loopMode ??
        ((parsed.timeline?.loop ?? true) ? "repeat" : "none"),
      speed: parsed.timeline?.speed ?? 1,
      steps: (parsed.timeline?.steps ?? []).map(normalizeTimelineStep)
    },
    nodes: parsed.nodes.map((node) => ({
      ...node,
      size: node.size ?? { width: 170, height: 86 }
    })),
    edges: parsed.edges.map((edge) => {
      let markerStart: ArchitectureEdgeMarker = edge.markerStart ?? "none";
      let markerEnd: ArchitectureEdgeMarker = edge.markerEnd ?? "arrow";

      if (edge.direction && !edge.markerStart && !edge.markerEnd) {
        if (edge.direction === "forward") {
          markerStart = "none";
          markerEnd = "arrow";
        } else if (edge.direction === "bidirectional") {
          markerStart = "arrow";
          markerEnd = "arrow";
        } else if (edge.direction === "none") {
          markerStart = "none";
          markerEnd = "none";
        }
      }

      return {
        ...edge,
        style: edge.style ?? "solid",
        markerStart,
        markerEnd,
        metadata: edge.metadata ?? {}
      };
    })
  };

  validateArchitectureDocument(normalized);

  return normalized;
};
