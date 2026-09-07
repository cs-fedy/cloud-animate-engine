import type {
  AnimationAction,
  AnimationActionType,
  ArchitectureDocument,
  ArchitectureEdge,
  ArchitectureGroup,
  ArchitectureGroupType,
  ArchitectureGroupTitlePosition,
  AnimationTargetType
} from "../../domain/architecture";
import type { Selection } from "../selection/types";
import {
  Trash2,
  X,
  SendToBack,
  BringToFront,
  Highlighter,
  ArrowRightLeft,
  StickyNote,
  Eye,
  PlusCircle,
  Wand2,
} from "lucide-react";

type InspectorPanelProps = {
  activeStepId: string | null;
  document: ArchitectureDocument;
  selection: Selection;
  onAddActionToStep: (stepId: string, action: AnimationAction) => void;
  onCreateStep: (targetId: string, type: AnimationActionType) => void;
  onDeleteAction: (stepId: string, actionId: string) => void;
  onDeleteStep: (stepId: string) => void;
  onRenameStep: (stepId: string, title: string) => void;
  onUpdateAction: (
    stepId: string,
    actionId: string,
    input: Partial<Omit<AnimationAction, "id">>
  ) => void;
  onUpdateAnnotation: (id: string, text: string) => void;
  onUpdateEdge: (
    id: string,
    input: Pick<ArchitectureEdge, "label" | "style" | "markerStart" | "markerEnd" | "metadata">
  ) => void;
  onUpdateGroup: (
    id: string,
    input: Pick<ArchitectureGroup, "title" | "accent" | "type" | "titlePosition">
  ) => void;
  onReorderGroup: (id: string, direction: "forward" | "backward") => void;
  onUpdateNode: (id: string, label: string) => void;
  onUpdateNodeStatus: (id: string, status: any) => void;
};

export const InspectorPanel = ({
  activeStepId,
  document,
  selection,
  onAddActionToStep,
  onCreateStep,
  onDeleteAction,
  onDeleteStep,
  onRenameStep,
  onUpdateAction,
  onUpdateAnnotation,
  onUpdateEdge,
  onUpdateGroup,
  onReorderGroup,
  onUpdateNode,
  onUpdateNodeStatus
}: InspectorPanelProps) => {
  const activeStep = document.timeline.steps.find((item) => item.id === activeStepId);
  const node =
    selection.type === "node"
      ? document.nodes.find((item) => item.id === selection.id)
      : undefined;
  const edge =
    selection.type === "edge"
      ? document.edges.find((item) => item.id === selection.id)
      : undefined;
  const annotation =
    selection.type === "annotation"
      ? document.annotations.find((item) => item.id === selection.id)
      : undefined;
  const group =
    selection.type === "group"
      ? document.groups.find((item) => item.id === selection.id)
      : undefined;

  const allTargets = [
    ...document.nodes.map((item) => ({
      id: item.id,
      label: `Service: ${item.label}`,
      targetType: "node" as const
    })),
    ...document.edges.map((item) => ({
      id: item.id,
      label: `Link: ${item.label || item.id}`,
      targetType: "edge" as const
    })),
    ...document.annotations.map((item) => ({
      id: item.id,
      label: `Note: ${item.text}`,
      targetType: "annotation" as const
    })),
    ...document.groups.map((item) => ({
      id: item.id,
      label: `Box: ${item.title}`,
      targetType: "group" as const
    })),
    {
      id: "viewport",
      label: "Viewport",
      targetType: "viewport" as const
    }
  ];

  const quickAction =
    selection.type === "node"
      ? { targetId: selection.id, targetType: "node" as const, type: "highlight" as const }
      : selection.type === "edge"
        ? { targetId: selection.id, targetType: "edge" as const, type: "show-edge" as const }
        : selection.type === "annotation"
          ? {
              targetId: selection.id,
              targetType: "annotation" as const,
              type: "show-annotation" as const
            }
          : selection.type === "group"
            ? { targetId: selection.id, targetType: "group" as const, type: "show-group" as const }
            : null;

  const targetOptionsForAction = (action: AnimationAction) => {
    if (action.type === "show-edge" || action.type === "hide-edge" || action.type === "packet-flow") {
      return allTargets.filter((item) => item.targetType === "edge");
    }

    if (action.type === "show-annotation" || action.type === "hide-annotation") {
      return allTargets.filter((item) => item.targetType === "annotation");
    }

    if (action.type === "show-group" || action.type === "hide-group") {
      return allTargets.filter((item) => item.targetType === "group");
    }

    if (action.type === "move-node") {
      return allTargets.filter((item) => item.targetType === "node");
    }

    if (action.type === "pan-to" || action.type === "zoom-to") {
      return allTargets.filter(
        (item) => item.targetType === "viewport" || item.targetType === "node"
      );
    }

    return allTargets.filter((item) => item.targetType !== "viewport");
  };

  const parseTargetValue = (
    value: string
  ): { targetId: string; targetType: AnimationTargetType } => {
    const [targetType, ...idParts] = value.split(":");
    return {
      targetId: idParts.join(":") || "viewport",
      targetType: targetType as AnimationTargetType
    };
  };

  return (
    <aside className="min-h-0 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Inspector</h2>

      {selection.type === "none" && (
        <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Select a service, link, or note to edit its properties and add it to the
          animation timeline.
        </div>
      )}

      {activeStep && (
        <section className="mt-5 space-y-4 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Active step</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Edit the selected step and its actions.
              </p>
            </div>
            <button
              className="rounded-md border border-red-300 p-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
              onClick={() => onDeleteStep(activeStep.id)}
              title="Delete step"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
            Step title
            <input
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-blue-950"
              value={activeStep.title}
              onChange={(event) => onRenameStep(activeStep.id, event.target.value)}
            />
          </label>
          {selection.type === "node" && (
            <button
              className="flex w-full items-center justify-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300 dark:hover:bg-amber-900"
              onClick={() => {
                onAddActionToStep(activeStep.id, {
                  type: "show-node",
                  targetId: selection.id,
                  targetType: "node",
                  durationMs: 400,
                  delayMs: 0,
                  easing: "ease-in"
                });
                onAddActionToStep(activeStep.id, {
                  type: "pan-to",
                  targetId: selection.id,
                  targetType: "node",
                  durationMs: 800,
                  delayMs: 400,
                  easing: "ease-in-out"
                });
                onAddActionToStep(activeStep.id, {
                  type: "highlight",
                  targetId: selection.id,
                  targetType: "node",
                  durationMs: 800,
                  delayMs: 1200,
                  easing: "linear"
                });
              }}
            >
              <Wand2 className="h-4 w-4" /> Preset: Reveal & Focus
            </button>
          )}
          {selection.type === "edge" && edge && (
            <button
              className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
              onClick={() => {
                onAddActionToStep(activeStep.id, {
                  type: "highlight",
                  targetId: edge.sourceId,
                  targetType: "node",
                  durationMs: 400,
                  delayMs: 0,
                  easing: "linear"
                });
                onAddActionToStep(activeStep.id, {
                  type: "packet-flow",
                  targetId: edge.id,
                  targetType: "edge",
                  durationMs: 1200,
                  delayMs: 400,
                  easing: "ease-in-out"
                });
                onAddActionToStep(activeStep.id, {
                  type: "highlight",
                  targetId: edge.targetId,
                  targetType: "node",
                  durationMs: 400,
                  delayMs: 1600,
                  easing: "linear"
                });
              }}
            >
              <Wand2 className="h-4 w-4" /> Preset: Data Flow
            </button>
          )}
          {quickAction && (
            <button
              className="flex w-full items-center justify-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
              onClick={() =>
                onAddActionToStep(activeStep.id, {
                  type: quickAction.type,
                  targetId: quickAction.targetId,
                  targetType: quickAction.targetType,
                  durationMs: 800,
                  delayMs: 0,
                  easing: "linear"
                })
              }
            >
              <PlusCircle className="h-4 w-4" /> Add action for current selection
            </button>
          )}
          <div className="space-y-3">
            {activeStep.actions.map((action, index) => {
              const targetOptions = targetOptionsForAction(action);
              const selectedTargetValue = `${action.targetType ?? "node"}:${action.targetId}`;

              return (
                <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950" key={action.id ?? `${activeStep.id}-${index}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Action {index + 1}
                    </span>
                    <button
                      className="rounded-md border border-slate-200 p-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                      onClick={() => action.id && onDeleteAction(activeStep.id, action.id)}
                      title="Remove"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-3">
                    <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Type
                      <select
                        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-blue-950"
                        value={action.type}
                        onChange={(event) =>
                          action.id &&
                          onUpdateAction(activeStep.id, action.id, {
                            type: event.target.value as AnimationActionType
                          })
                        }
                      >
                        <option value="highlight">Highlight</option>
                        <option value="show-node">Show node</option>
                        <option value="hide-node">Hide node</option>
                        <option value="show-edge">Show edge</option>
                        <option value="hide-edge">Hide edge</option>
                        <option value="show-annotation">Show annotation</option>
                        <option value="hide-annotation">Hide annotation</option>
                        <option value="show-group">Show group</option>
                        <option value="hide-group">Hide group</option>
                        <option value="move-node">Move node</option>
                        <option value="pan-to">Pan to</option>
                        <option value="zoom-to">Zoom to</option>
                        <option value="packet-flow">Packet flow</option>
                        <option value="change-status">Change status</option>
                        <option value="deployment-progress">Deployment progress</option>
                      </select>
                    </label>
                    <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Target
                      <select
                        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-blue-950"
                        value={selectedTargetValue}
                        onChange={(event) => {
                          if (!action.id) {
                            return;
                          }

                          const nextTarget = parseTargetValue(event.target.value);
                          onUpdateAction(activeStep.id, action.id, nextTarget);
                        }}
                      >
                        {targetOptions.map((option) => (
                          <option key={`${option.targetType}:${option.id}`} value={`${option.targetType}:${option.id}`}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Delay
                        <input
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          min="0"
                          step="50"
                          type="number"
                          value={action.delayMs ?? 0}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              delayMs: Number(event.target.value)
                            })
                          }
                        />
                      </label>
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Duration
                        <input
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          min="50"
                          step="50"
                          type="number"
                          value={action.durationMs}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              durationMs: Number(event.target.value)
                            })
                          }
                        />
                      </label>
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Easing
                        <select
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          value={action.easing ?? "linear"}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              easing: event.target.value as AnimationAction["easing"]
                            })
                          }
                        >
                          <option value="linear">Linear</option>
                          <option value="ease-in">Ease in</option>
                          <option value="ease-out">Ease out</option>
                          <option value="ease-in-out">Ease in/out</option>
                        </select>
                      </label>
                    </div>
                    {action.type === "move-node" && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          X
                          <input
                            className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            step="10"
                            type="number"
                            value={action.position?.x ?? 0}
                            onChange={(event) =>
                              action.id &&
                              onUpdateAction(activeStep.id, action.id, {
                                position: {
                                  x: Number(event.target.value),
                                  y: action.position?.y ?? 0
                                }
                              })
                            }
                          />
                        </label>
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Y
                          <input
                            className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            step="10"
                            type="number"
                            value={action.position?.y ?? 0}
                            onChange={(event) =>
                              action.id &&
                              onUpdateAction(activeStep.id, action.id, {
                                position: {
                                  x: action.position?.x ?? 0,
                                  y: Number(event.target.value)
                                }
                              })
                            }
                          />
                        </label>
                      </div>
                    )}
                    {action.type === "pan-to" && (action.targetType === "viewport" || action.targetId === "viewport") && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Pan X
                          <input
                            className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            step="10"
                            type="number"
                            value={action.position?.x ?? 0}
                            onChange={(event) =>
                              action.id &&
                              onUpdateAction(activeStep.id, action.id, {
                                position: {
                                  x: Number(event.target.value),
                                  y: action.position?.y ?? 0
                                }
                              })
                            }
                          />
                        </label>
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Pan Y
                          <input
                            className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            step="10"
                            type="number"
                            value={action.position?.y ?? 0}
                            onChange={(event) =>
                              action.id &&
                              onUpdateAction(activeStep.id, action.id, {
                                position: {
                                  x: action.position?.x ?? 0,
                                  y: Number(event.target.value)
                                }
                              })
                            }
                          />
                        </label>
                      </div>
                    )}
                    {action.type === "zoom-to" && (
                      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Zoom
                        <input
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          max="3"
                          min="0.25"
                          step="0.1"
                          type="number"
                          value={action.zoom ?? 1}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              zoom: Number(event.target.value)
                            })
                          }
                        />
                      </label>
                    )}
                    {action.type === "change-status" && (
                      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Status
                        <select
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          value={action.status ?? "none"}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              status: event.target.value as any
                            })
                          }
                        >
                          <option value="none">None</option>
                          <option value="active">Active</option>
                          <option value="failed">Failed</option>
                          <option value="warning">Warning</option>
                          <option value="scaling">Scaling</option>
                        </select>
                      </label>
                    )}
                    {action.type === "deployment-progress" && (
                      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Progress (0.0 - 1.0)
                        <input
                          className="mt-2 w-full rounded-md border border-slate-300 px-2 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          max="1"
                          min="0"
                          step="0.1"
                          type="number"
                          value={action.progress ?? 0}
                          onChange={(event) =>
                            action.id &&
                            onUpdateAction(activeStep.id, action.id, {
                              progress: Number(event.target.value)
                            })
                          }
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
            {activeStep.actions.length === 0 && (
              <div className="rounded-md border border-dashed border-slate-300 bg-white px-3 py-4 text-sm text-slate-500">
                This step has no actions yet. Select an element and add one.
              </div>
            )}
          </div>
        </section>
      )}

      {node && (
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Service label
            </label>
            <input
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={node.label}
              onChange={(event) => onUpdateNode(node.id, event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Service status
            </label>
            <select
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={node.status ?? "none"}
              onChange={(event) => onUpdateNodeStatus(node.id, event.target.value)}
            >
              <option value="none">None (Standard)</option>
              <option value="active">Active</option>
              <option value="failed">Failed</option>
              <option value="warning">Warning</option>
              <option value="scaling">Scaling</option>
            </select>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Provider</dt>
              <dd className="font-medium">{node.provider}</dd>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Category</dt>
              <dd className="font-medium">{node.category}</dd>
            </div>
          </dl>
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            onClick={() => onCreateStep(node.id, "highlight")}
          >
            <Highlighter className="h-4 w-4" /> Add highlight step
          </button>
        </div>
      )}

      {edge && (
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Link label
            </label>
            <input
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={edge.label}
              onChange={(event) =>
                onUpdateEdge(edge.id, {
                  label: event.target.value,
                  style: edge.style,
                  markerStart: edge.markerStart,
                  markerEnd: edge.markerEnd,
                  metadata: edge.metadata
                })
              }
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Link style
            </label>
            <select
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={edge.style}
              onChange={(event) =>
                onUpdateEdge(edge.id, {
                  label: edge.label,
                  style: event.target.value as ArchitectureEdge["style"],
                  markerStart: edge.markerStart,
                  markerEnd: edge.markerEnd,
                  metadata: edge.metadata
                })
              }
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="animated">Animated</option>
              <option value="secure">Secure</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Start Marker
              </label>
              <select
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={edge.markerStart}
                onChange={(event) =>
                  onUpdateEdge(edge.id, {
                    label: edge.label,
                    style: edge.style,
                    markerStart: event.target.value as any,
                    markerEnd: edge.markerEnd,
                    metadata: edge.metadata
                  })
                }
              >
                <option value="none">None</option>
                <option value="arrow">Arrow</option>
                <option value="circle">Circle</option>
                <option value="diamond">Diamond</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                End Marker
              </label>
              <select
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={edge.markerEnd}
                onChange={(event) =>
                  onUpdateEdge(edge.id, {
                    label: edge.label,
                    style: edge.style,
                    markerStart: edge.markerStart,
                    markerEnd: event.target.value as any,
                    metadata: edge.metadata
                  })
                }
              >
                <option value="none">None</option>
                <option value="arrow">Arrow</option>
                <option value="circle">Circle</option>
                <option value="diamond">Diamond</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(["protocol", "port", "payload", "latency"] as const).map((field) => (
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" key={field}>
                {field}
                <input
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  value={edge.metadata[field] ?? ""}
                  onChange={(event) =>
                    onUpdateEdge(edge.id, {
                      label: edge.label,
                      style: edge.style,
                      markerStart: edge.markerStart,
                      markerEnd: edge.markerEnd,
                      metadata: {
                        ...edge.metadata,
                        [field]: event.target.value
                      }
                    })
                  }
                />
              </label>
            ))}
          </div>
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            onClick={() => onCreateStep(edge.id, "show-edge")}
          >
            <ArrowRightLeft className="h-4 w-4" /> Add flow step
          </button>
        </div>
      )}

      {annotation && (
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Annotation
            </label>
            <textarea
              className="mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={annotation.text}
              onChange={(event) =>
                onUpdateAnnotation(annotation.id, event.target.value)
              }
            />
          </div>
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            onClick={() => onCreateStep(annotation.id, "show-annotation")}
          >
            <StickyNote className="h-4 w-4" /> Add note step
          </button>
        </div>
      )}

      {group && (
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Box title
            </label>
            <input
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={group.title}
              onChange={(event) =>
                onUpdateGroup(group.id, {
                  title: event.target.value,
                  accent: group.accent,
                  type: group.type,
                  titlePosition: group.titlePosition
                })
              }
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Color
            </label>
            <input
              className="mt-2 h-10 w-full rounded-md border border-slate-300 px-2"
              type="color"
              value={group.accent}
              onChange={(event) =>
                onUpdateGroup(group.id, {
                  title: group.title,
                  accent: event.target.value,
                  type: group.type,
                  titlePosition: group.titlePosition
                })
              }
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Box type
            </label>
            <select
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={group.type || "default"}
              onChange={(event) =>
                onUpdateGroup(group.id, {
                  title: group.title,
                  accent: group.accent,
                  type: event.target.value as any,
                  titlePosition: group.titlePosition
                })
              }
            >
              <option value="default">Generic Box</option>
              <option value="vpc">VPC</option>
              <option value="subnet">Subnet</option>
              <option value="security-group">Security Group</option>
              <option value="az">Availability Zone</option>
              <option value="auto-scaling-group">Auto Scaling Group</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Title Position
            </label>
            <select
              className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={group.titlePosition || "top-left"}
              onChange={(event) =>
                onUpdateGroup(group.id, {
                  title: group.title,
                  accent: group.accent,
                  type: group.type,
                  titlePosition: event.target.value as any
                })
              }
            >
              <option value="top-left">Top Left</option>
              <option value="top-center">Top Center</option>
              <option value="top-right">Top Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-center">Bottom Center</option>
              <option value="bottom-right">Bottom Right</option>
            </select>
          </div>
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            onClick={() => onCreateStep(group.id, "show-group")}
          >
            <Eye className="h-4 w-4" /> Add reveal step
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => onReorderGroup(group.id, "backward")}
            >
              <SendToBack className="h-4 w-4" /> Backward
            </button>
            <button
              className="flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => onReorderGroup(group.id, "forward")}
            >
              <BringToFront className="h-4 w-4" /> Forward
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
