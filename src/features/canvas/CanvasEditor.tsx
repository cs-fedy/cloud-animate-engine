import { useEffect, useRef, useState } from "react";
import type {
  ArchitectureAnnotation,
  ArchitectureDocument,
  ArchitectureGroup,
  ArchitectureNode,
  CloudServiceTemplate,
  Point
} from "../../domain/architecture";
import { Shield } from "lucide-react";
import type { Selection } from "../selection/types";
import type { CanvasAnimationState } from "../timeline/canvasAnimationState";

type CanvasEditorProps = {
  animationState: CanvasAnimationState;
  document: ArchitectureDocument;
  interactionMode: "select" | "pan";
  selectedElementIds: Set<string>;
  selection: Selection;
  snapToGrid: boolean;
  documentationMode?: boolean;
  onAddAnnotation: (position: Point) => void;
  onAddGroup: (position: Point) => void;
  onDropGroup: (payload: { type: string; title: string; accent: string }, position: Point) => void;
  onDropService: (service: CloudServiceTemplate, position: Point) => void;
  onMoveAnnotation: (annotationId: string, position: Point) => void;
  onMoveEdgeLabel: (edgeId: string, position: Point) => void;
  onMoveGroup: (groupId: string, position: Point) => void;
  onMoveSelection: (delta: Point) => void;
  onMoveNode: (nodeId: string, position: Point) => void;
  onInteractionEnd: () => void;
  onInteractionStart: () => void;
  onResizeGroup: (groupId: string, size: ArchitectureGroup["size"]) => void;
  onResizeNode: (nodeId: string, size: ArchitectureNode["size"]) => void;
  onSelect: (selection: Selection, additive?: boolean) => void;
  onSelectMany: (selection: Array<{ type: "node" | "annotation" | "group"; id: string }>) => void;
  onSelectNode: (nodeId: string, additive?: boolean) => void;
  onLinkNodes: (sourceId: string, targetId: string) => void;
};

type DragState = {
  id: string;
  offset: Point;
  origin: Point;
  type: "node" | "annotation" | "group" | "edge-label" | "link-draw";
  current?: Point;
};

type ResizeState = {
  id: string;
  origin: Point;
  startSize: ArchitectureGroup["size"] | ArchitectureNode["size"];
  type: "group" | "node";
};

type MarqueeState = {
  origin: Point;
  current: Point;
};

type PanState = {
  startClient: Point;
  startScroll: Point;
};

type Bounds = {
  id: string;
  type: "node" | "annotation" | "group";
  x: number;
  y: number;
  width: number;
  height: number;
};

const defaultNodeSize = {
  width: 170,
  height: 86
};

const centerOf = (node: ArchitectureNode): Point => ({
  x: node.position.x + (node.size?.width ?? defaultNodeSize.width) / 2,
  y: node.position.y + (node.size?.height ?? defaultNodeSize.height) / 2
});

export const CanvasEditor = ({
  animationState,
  document,
  interactionMode,
  selectedElementIds,
  selection,
  snapToGrid,
  documentationMode,
  onAddAnnotation,
  onAddGroup,
  onDropGroup,
  onDropService,
  onMoveAnnotation,
  onMoveEdgeLabel,
  onMoveGroup,
  onMoveSelection,
  onMoveNode,
  onInteractionEnd,
  onInteractionStart,
  onResizeGroup,
  onResizeNode,
  onSelect,
  onSelectMany,
  onSelectNode,
  onLinkNodes
}: CanvasEditorProps) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [marqueeState, setMarqueeState] = useState<MarqueeState | null>(null);
  const [panState, setPanState] = useState<PanState | null>(null);
  const [resizeState, setResizeState] = useState<ResizeState | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!animationState.viewportZoom) {
      return;
    }

    setZoom(Math.min(1.8, Math.max(0.5, animationState.viewportZoom)));
  }, [animationState.viewportZoom]);

  useEffect(() => {
    if (!animationState.viewportPosition || !scrollRef.current) {
      return;
    }

    const nextZoom = animationState.viewportZoom ?? zoom;
    const viewportPosition = animationState.viewportPosition;
    const viewport = scrollRef.current;

    window.requestAnimationFrame(() => {
      viewport.scrollLeft = Math.max(
        0,
        viewportPosition.x * nextZoom - viewport.clientWidth / 2
      );
      viewport.scrollTop = Math.max(
        0,
        viewportPosition.y * nextZoom - viewport.clientHeight / 2
      );
    });
  }, [animationState.viewportPosition, animationState.viewportZoom, zoom]);

  useEffect(() => {
    if (!panState) {
      return;
    }

    const handleMouseUp = () => setPanState(null);
    window.addEventListener("mouseup", handleMouseUp);

    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, [panState]);

  const snapPoint = (point: Point): Point => {
    if (!snapToGrid) {
      return point;
    }

    return {
      x: Math.round(point.x / 24) * 24,
      y: Math.round(point.y / 24) * 24
    };
  };

  const toCanvasPoint = (clientX: number, clientY: number): Point => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: Math.round((clientX - (rect?.left ?? 0)) / zoom),
      y: Math.round((clientY - (rect?.top ?? 0)) / zoom)
    };
  };

  const renderedNodes = document.nodes.map((node) => ({
    ...node,
    position: animationState.nodePositions.get(node.id) ?? node.position
  }));
  const nodesById = new Map(renderedNodes.map((node) => [node.id, node]));

  const annotationBounds = (annotation: ArchitectureAnnotation): Bounds => ({
    id: annotation.id,
    type: "annotation",
    x: annotation.position.x,
    y: annotation.position.y,
    width: 224,
    height: 64
  });

  const elementBounds: Bounds[] = [
    ...renderedNodes.map((node) => ({
      id: node.id,
      type: "node" as const,
      x: node.position.x,
      y: node.position.y,
      width: node.size?.width ?? defaultNodeSize.width,
      height: node.size?.height ?? defaultNodeSize.height
    })),
    ...document.annotations.map(annotationBounds),
    ...document.groups.map((group) => ({
      id: group.id,
      type: "group" as const,
      x: group.position.x,
      y: group.position.y,
      width: group.size.width,
      height: group.size.height
    }))
  ];

  const marqueeRect = marqueeState
    ? {
        x: Math.min(marqueeState.origin.x, marqueeState.current.x),
        y: Math.min(marqueeState.origin.y, marqueeState.current.y),
        width: Math.abs(marqueeState.current.x - marqueeState.origin.x),
        height: Math.abs(marqueeState.current.y - marqueeState.origin.y)
      }
    : null;

  const isInsideMarquee = (bounds: Bounds) => {
    if (!marqueeRect) {
      return false;
    }

    return (
      bounds.x >= marqueeRect.x &&
      bounds.y >= marqueeRect.y &&
      bounds.x + bounds.width <= marqueeRect.x + marqueeRect.width &&
      bounds.y + bounds.height <= marqueeRect.y + marqueeRect.height
    );
  };

  const fitToContent = () => {
    if (elementBounds.length === 0 || !scrollRef.current) {
      setZoom(1);
      return;
    }

    const minX = Math.min(...elementBounds.map((item) => item.x));
    const minY = Math.min(...elementBounds.map((item) => item.y));
    const maxX = Math.max(...elementBounds.map((item) => item.x + item.width));
    const maxY = Math.max(...elementBounds.map((item) => item.y + item.height));
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const viewportWidth = Math.max(1, scrollRef.current.clientWidth - 96);
    const viewportHeight = Math.max(1, scrollRef.current.clientHeight - 96);
    const nextZoom = Math.min(1.8, Math.max(0.5, Math.min(viewportWidth / width, viewportHeight / height)));

    setZoom(nextZoom);
    window.requestAnimationFrame(() => {
      if (!scrollRef.current) {
        return;
      }

      scrollRef.current.scrollLeft = Math.max(0, minX * nextZoom - 48);
      scrollRef.current.scrollTop = Math.max(0, minY * nextZoom - 48);
    });
  };

  return (
    <section
      className={`relative h-full w-full overflow-hidden bg-slate-200 dark:bg-slate-900 ${
        panState ? "cursor-grabbing" : interactionMode === "pan" ? "cursor-grab" : ""
      }`}
      onMouseDownCapture={(event) => {
        if (interactionMode !== "pan" || event.button !== 0 || !scrollRef.current) {
          return;
        }

        const target = event.target as HTMLElement | null;

        if (target?.closest('[data-canvas-control="true"]')) {
          return;
        }

        setPanState({
          startClient: { x: event.clientX, y: event.clientY },
          startScroll: {
            x: scrollRef.current.scrollLeft,
            y: scrollRef.current.scrollTop
          }
        });
        event.preventDefault();
        event.stopPropagation();
      }}
      onMouseMove={(event) => {
        if (!panState || !scrollRef.current) {
          return;
        }

        scrollRef.current.scrollLeft = Math.max(
          0,
          panState.startScroll.x - (event.clientX - panState.startClient.x)
        );
        scrollRef.current.scrollTop = Math.max(
          0,
          panState.startScroll.y - (event.clientY - panState.startClient.y)
        );
      }}
      onMouseUp={() => setPanState(null)}
    >
      <div className="h-full w-full overflow-auto" ref={scrollRef}>
      <div
        id="architecture-canvas-grid"
        className="canvas-grid relative h-[1600px] w-[2400px] origin-top-left overflow-hidden"
        onClick={() => {
          if (interactionMode === "pan") {
            return;
          }

          onSelect({ type: "none" });
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const servicePayload = event.dataTransfer.getData("application/cloud-service");
          if (servicePayload) {
            const service = JSON.parse(servicePayload) as CloudServiceTemplate;
            onDropService(service, toCanvasPoint(event.clientX, event.clientY));
            return;
          }

          const groupPayload = event.dataTransfer.getData("application/architecture-group");
          if (groupPayload) {
            const group = JSON.parse(groupPayload);
            onDropGroup({ type: group.type, title: group.name, accent: group.accent }, toCanvasPoint(event.clientX, event.clientY));
            return;
          }
        }}
        onMouseMove={(event) => {
          if (panState) {
            return;
          }

          if (resizeState) {
            const point = toCanvasPoint(event.clientX, event.clientY);
            const size = snapPoint({
              x: resizeState.startSize.width + point.x - resizeState.origin.x,
              y: resizeState.startSize.height + point.y - resizeState.origin.y
            });
            if (resizeState.type === "group") {
              onResizeGroup(resizeState.id, {
                width: size.x,
                height: size.y
              });
              return;
            }

            onResizeNode(resizeState.id, {
              width: size.x,
              height: size.y
            });
            return;
          }

          if (!dragState) {
            if (marqueeState) {
              setMarqueeState((current) =>
                current
                  ? {
                      ...current,
                      current: toCanvasPoint(event.clientX, event.clientY)
                    }
                  : current
              );
            }
            return;
          }

          const point = toCanvasPoint(event.clientX, event.clientY);

          if (selectedElementIds.has(dragState.id)) {
            const delta = snapPoint({
              x: point.x - dragState.origin.x,
              y: point.y - dragState.origin.y
            });
            onMoveSelection(delta);
            setDragState({
              ...dragState,
              origin: point
            });
            return;
          }

          const position = snapPoint({
            x: point.x - dragState.offset.x,
            y: point.y - dragState.offset.y
          });

          if (dragState.type === "node") {
            onMoveNode(dragState.id, position);
            return;
          }

          if (dragState.type === "annotation") {
            onMoveAnnotation(dragState.id, position);
            return;
          }

          if (dragState.type === "edge-label") {
            onMoveEdgeLabel(dragState.id, position);
            return;
          }

          if (dragState.type === "link-draw") {
            setDragState({
              ...dragState,
              current: point
            });
            return;
          }

          if (dragState.type === "group") {
            onMoveGroup(dragState.id, position);
          }
        }}
        onMouseUp={() => {
          if (panState) {
            return;
          }

          if (marqueeState) {
            onSelectMany(
              elementBounds
                .filter(isInsideMarquee)
                .map((bounds) => ({ type: bounds.type, id: bounds.id }))
            );
          }

          setDragState(null);
          setMarqueeState(null);
          setResizeState(null);
          onInteractionEnd();
        }}
        onMouseDown={(event) => {
          if (interactionMode === "pan") {
            return;
          }

          if (event.target !== event.currentTarget) {
            return;
          }

          const point = toCanvasPoint(event.clientX, event.clientY);
          setMarqueeState({ origin: point, current: point });
          onSelect({ type: "none" });
        }}
        ref={canvasRef}
        style={{ transform: `scale(${zoom})` }}
      >
        {dragState?.type === "link-draw" && dragState.current && (
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible z-50">
            {(() => {
              const sourceNode = renderedNodes.find((n) => n.id === dragState.id);
              if (!sourceNode) return null;
              const sourceCenter = centerOf(sourceNode);
              return (
                <line
                  x1={sourceCenter.x}
                  y1={sourceCenter.y}
                  x2={dragState.current.x}
                  y2={dragState.current.y}
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              );
            })()}
          </svg>
        )}
        {document.groups.map((group) => {
          const isSelected =
            selectedElementIds.has(group.id) ||
            (selection.type === "group" && selection.id === group.id);
          const isHidden = animationState.hiddenTargetIds.has(group.id);
          const isActive =
            animationState.highlightedTargetIds.has(group.id) ||
            animationState.visibleTargetIds.has(group.id);

          const type = group.type || "default";
          const titlePos = group.titlePosition || "top-left";
          
          let borderStyle = "border-dashed border-slate-400 dark:border-slate-600";
          if (type === "vpc") borderStyle = "border-solid border-green-600/50 dark:border-green-400/50";
          else if (type === "subnet") borderStyle = "border-dashed border-blue-500/50 dark:border-blue-400/50";
          else if (type === "security-group") borderStyle = "border-dotted border-red-500/50 dark:border-red-400/50";
          else if (type === "az") borderStyle = "border-solid border-amber-500/50 dark:border-amber-400/50";
          else if (type === "auto-scaling-group") borderStyle = "border-dashed border-pink-500/50 dark:border-pink-400/50";

          let titlePosClass = "left-3 top-2 text-left";
          if (titlePos === "top-center") titlePosClass = "left-1/2 -translate-x-1/2 top-2 text-center";
          else if (titlePos === "top-right") titlePosClass = "right-3 top-2 text-right";
          else if (titlePos === "bottom-left") titlePosClass = "left-3 bottom-2 text-left";
          else if (titlePos === "bottom-center") titlePosClass = "left-1/2 -translate-x-1/2 bottom-2 text-center";
          else if (titlePos === "bottom-right") titlePosClass = "right-3 bottom-2 text-right";

          return (
            <button
              className={`absolute rounded-md border-2 bg-white/30 transition dark:bg-slate-950/30 dark:text-slate-200 ${
                isSelected || isActive
                  ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-950"
                  : borderStyle
              } ${isHidden ? "opacity-20" : ""}`}
              key={group.id}
              onClick={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                event.stopPropagation();
                onSelect({ type: "group", id: group.id }, event.shiftKey);
              }}
              onMouseDown={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                event.stopPropagation();
                const point = toCanvasPoint(event.clientX, event.clientY);
                onInteractionStart();
                setDragState({
                  id: group.id,
                  offset: {
                    x: point.x - group.position.x,
                    y: point.y - group.position.y
                  },
                  origin: point,
                  type: "group"
                });
              }}
              style={{
                borderColor: isSelected || isActive ? undefined : group.accent,
                height: group.size.height,
                left: group.position.x,
                top: group.position.y,
                width: group.size.width
              }}
            >
              <span className={`absolute text-xs font-semibold text-slate-700 dark:text-slate-200 ${titlePosClass}`}>
                {group.title}
              </span>
              <span
                className="absolute bottom-1 right-1 size-4 cursor-se-resize rounded-sm border border-slate-300 bg-white"
                data-canvas-control="true"
                onMouseDown={(event) => {
                  event.stopPropagation();
                  onInteractionStart();
                  setDragState(null);
                  setResizeState({
                    id: group.id,
                    origin: toCanvasPoint(event.clientX, event.clientY),
                    startSize: group.size,
                    type: "group"
                  });
                }}
              />
            </button>
          );
        })}

        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            <marker
              id="arrow"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="8"
              refY="4"
            >
              <path d="M 0 0 L 8 4 L 0 8 z" fill="#475569" />
            </marker>
            <marker
              id="arrow-start"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="0"
              refY="4"
            >
              <path d="M 8 0 L 0 4 L 8 8 z" fill="#475569" />
            </marker>
            <marker
              id="circle"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="8"
              refY="4"
            >
              <circle cx="4" cy="4" r="3" fill="#475569" />
            </marker>
            <marker
              id="circle-start"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="0"
              refY="4"
            >
              <circle cx="4" cy="4" r="3" fill="#475569" />
            </marker>
            <marker
              id="diamond"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="8"
              refY="4"
            >
              <path d="M 0 4 L 4 0 L 8 4 L 4 8 z" fill="#475569" />
            </marker>
            <marker
              id="diamond-start"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="0"
              refY="4"
            >
              <path d="M 0 4 L 4 0 L 8 4 L 4 8 z" fill="#475569" />
            </marker>
          </defs>
          {document.edges.map((edge) => {
            const source = nodesById.get(edge.sourceId);
            const target = nodesById.get(edge.targetId);

            if (!source || !target) {
              return null;
            }

            const start = centerOf(source);
            const end = centerOf(target);
            const isSelected =
              selectedElementIds.has(edge.id) ||
              (selection.type === "edge" && selection.id === edge.id);
            const isHidden = animationState.hiddenTargetIds.has(edge.id);
            const isPacketFlow = animationState.packetEdgeIds.has(edge.id);
            const isActive =
              isPacketFlow ||
              animationState.highlightedTargetIds.has(edge.id) ||
              animationState.visibleTargetIds.has(edge.id);
            const isDashed = edge.style === "dashed" || edge.style === "secure";
            const stroke = edge.style === "secure" ? "#0f766e" : "#475569";
            const strokeWidth = 2;
            const labelPosition = edge.labelPosition ?? {
              x: (start.x + end.x) / 2 - 80,
              y: (start.y + end.y) / 2 - 16
            };

            return (
              <g key={edge.id} opacity={isHidden ? 0.18 : 1}>
                <path
                  className={
                    isPacketFlow || isActive || edge.style === "animated"
                      ? "edge-flow"
                      : undefined
                  }
                  d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`}
                  fill="none"
                  markerEnd={
                    edge.markerEnd && edge.markerEnd !== "none"
                      ? `url(#${edge.markerEnd})`
                      : undefined
                  }
                  markerStart={
                    edge.markerStart && edge.markerStart !== "none"
                      ? `url(#${edge.markerStart}-start)`
                      : undefined
                  }
                  stroke={isSelected || isActive ? "#2563eb" : stroke}
                  strokeDasharray={isDashed ? "5,5" : undefined}
                  strokeLinecap="round"
                  strokeWidth={isSelected || isActive ? 3 : strokeWidth}
                />
                <foreignObject
                  height="32"
                  width="160"
                  x={labelPosition.x}
                  y={labelPosition.y}
                >
                  <button
                className="pointer-events-auto max-w-[160px] truncate rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    data-canvas-control="true"
                    onClick={(event) => {
                      if (interactionMode === "pan") {
                        return;
                      }

                      event.stopPropagation();
                      onSelect({ type: "edge", id: edge.id }, event.shiftKey);
                    }}
                    onMouseDown={(event) => {
                      if (interactionMode === "pan") {
                        return;
                      }

                      event.stopPropagation();
                      const point = toCanvasPoint(event.clientX, event.clientY);
                      onInteractionStart();
                      setDragState({
                        id: edge.id,
                        offset: {
                          x: point.x - labelPosition.x,
                          y: point.y - labelPosition.y
                        },
                        origin: point,
                        type: "edge-label"
                      });
                    }}
                  >
                    {edge.label}
                  </button>
                </foreignObject>
              </g>
            );
          })}
        </svg>

        {document.annotations.map((annotation) => {
          const isHidden = animationState.hiddenTargetIds.has(annotation.id);
          const isActive =
            animationState.highlightedTargetIds.has(annotation.id) ||
            animationState.visibleTargetIds.has(annotation.id);

          return (
            <button
              className={`absolute max-w-56 rounded-md border bg-amber-50 px-3 py-2 text-left text-xs leading-5 text-amber-950 dark:bg-amber-950 dark:text-amber-100 ${
                selectedElementIds.has(annotation.id) || isActive
                  ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-950"
                  : "border-amber-200 dark:border-amber-800"
              } ${isHidden ? "opacity-20" : ""}`}
              key={annotation.id}
              onClick={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                event.stopPropagation();
                onSelect({ type: "annotation", id: annotation.id }, event.shiftKey);
              }}
              onMouseDown={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                event.stopPropagation();
                const point = toCanvasPoint(event.clientX, event.clientY);
                onInteractionStart();
                setDragState({
                  id: annotation.id,
                  offset: {
                    x: point.x - annotation.position.x,
                    y: point.y - annotation.position.y
                  },
                  origin: point,
                  type: "annotation"
                });
              }}
              style={{ left: annotation.position.x, top: annotation.position.y }}
            >
              {annotation.text}
            </button>
          );
        })}

        {renderedNodes.map((node) => {
          const size = node.size ?? defaultNodeSize;
          const isSelected =
            selectedElementIds.has(node.id) ||
            (selection.type === "node" && selection.id === node.id);
          const isHidden = animationState.hiddenTargetIds.has(node.id);
          const isActive =
            animationState.highlightedTargetIds.has(node.id) ||
            animationState.visibleTargetIds.has(node.id);

          return (
            <div
              className={`absolute select-none rounded-md border bg-white p-3 transition dark:bg-slate-950 ${
                animationState.highlightedTargetIds.has(node.id) ? "node-pulse" : ""
              } ${
                isSelected
                  ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-950"
                  : isActive
                    ? "border-blue-400 ring-2 ring-blue-100 dark:ring-blue-950"
                  : "border-slate-200 dark:border-slate-800"
              } ${isHidden ? "opacity-20 grayscale" : ""}`}
              key={node.id}
              onClick={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                event.stopPropagation();
                onSelectNode(node.id, event.shiftKey);
              }}
              onMouseUp={(event) => {
                if (dragState?.type === "link-draw" && dragState.id !== node.id) {
                  onLinkNodes(dragState.id, node.id);
                  setDragState(null);
                  onInteractionEnd();
                  event.stopPropagation();
                }
              }}
              onMouseDown={(event) => {
                if (interactionMode === "pan") {
                  return;
                }

                const point = toCanvasPoint(event.clientX, event.clientY);
                onInteractionStart();
                setDragState({
                  id: node.id,
                  offset: {
                    x: point.x - node.position.x,
                    y: point.y - node.position.y
                  },
                  origin: point,
                  type: "node"
                });
              }}
              style={{
                left: node.position.x,
                top: node.position.y,
                width: size.width,
                minHeight: size.height
              }}
            >
              <div className="flex items-center gap-3">
                <div className="grid size-11 shrink-0 place-items-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                  {node.iconPath ? (
                    <img
                      alt=""
                      className="size-8 object-contain"
                      draggable={false}
                      src={node.iconPath}
                    />
                  ) : (
                    <span
                      className="grid size-8 place-items-center rounded text-[10px] font-bold text-white"
                      style={{ backgroundColor: node.accent }}
                    >
                      {node.provider}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                    {node.label}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    {node.category}
                  </div>
                </div>
              </div>
              {isSelected && (
                <button
                  aria-label={`Start link from ${node.label}`}
                  className="absolute -right-3 top-1/2 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-blue-950 dark:hover:text-blue-300"
                  data-canvas-control="true"
                  title="Start link"
                  onMouseDown={(event) => {
                    event.stopPropagation();
                    const point = toCanvasPoint(event.clientX, event.clientY);
                    onInteractionStart();
                    setDragState({
                      id: node.id,
                      offset: { x: 0, y: 0 },
                      origin: point,
                      current: point,
                      type: "link-draw"
                    });
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                </button>
              )}
              {isSelected && (
                <span
                  className="absolute bottom-1 right-1 size-4 cursor-se-resize rounded-sm border border-slate-300 bg-white"
                  data-canvas-control="true"
                  onMouseDown={(event) => {
                    event.stopPropagation();
                    onInteractionStart();
                    setDragState(null);
                    setResizeState({
                      id: node.id,
                      origin: toCanvasPoint(event.clientX, event.clientY),
                      startSize: size,
                      type: "node"
                    });
                  }}
                />
              )}
            </div>
          );
        })}

        {marqueeRect && (
          <div
            className="pointer-events-none absolute border border-blue-500 bg-blue-500/10"
            style={{
              height: marqueeRect.height,
              left: marqueeRect.x,
              top: marqueeRect.y,
              width: marqueeRect.width
            }}
          />
        )}
      </div>
    </div>

      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
        <div className="flex gap-1.5 rounded-md border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <button
            className="rounded px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={() => onAddGroup({ x: 72, y: 72 })}
          >
            Add box
          </button>
          <button
            className="rounded px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={() => onAddAnnotation({ x: 80, y: 80 })}
          >
            Add note
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <span className="px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            {snapToGrid ? "Snap" : "Free"}
          </span>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
          <button
            className="flex size-7 items-center justify-center rounded border border-slate-200 text-sm font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={() => setZoom((current) => Math.max(0.5, current - 0.1))}
          >
            -
          </button>
          <span className="w-10 text-center text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            className="flex size-7 items-center justify-center rounded border border-slate-200 text-sm font-bold transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={() => setZoom((current) => Math.min(1.8, current + 0.1))}
          >
            +
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
          <button
            className="rounded px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={fitToContent}
          >
            Fit
          </button>
          <button
            className="rounded px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
            data-canvas-control="true"
            onClick={() => setZoom(1)}
          >
            1:1
          </button>
        </div>
      </div>
    </section>
  );
};
