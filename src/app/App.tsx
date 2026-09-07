import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasEditor } from "../features/canvas/CanvasEditor";
import { InspectorPanel } from "../features/inspector/InspectorPanel";
import { PalettePanel } from "../features/palette/PalettePanel";
import { TimelinePanel } from "../features/timeline/TimelinePanel";
import { cloudServices } from "../data/cloudServices";
import { architectureTemplates } from "../data/templates";
import {
  addAnimationStep,
  addActionToAnimationStep,
  addAnnotation,
  addCloudService,
  addGroup,
  alignArchitectureSelection,
  createArchitectureDocument,
  deleteArchitectureElement,
  deserializeArchitectureDocument,
  deleteAnimationStep,
  deleteAnimationStepAction,
  distributeArchitectureSelection,
  duplicateArchitectureSelection,
  linkCloudServices,
  moveAnnotation,
  moveArchitectureSelection,
  moveEdgeLabel,
  moveGroup,
  moveCloudService,
  resizeGroup,
  resizeCloudService,
  reorderGroup,
  reorderAnimationStep,
  renameAnimationStep,
  serializeArchitectureDocument,
  setTimelineLoopMode,
  setTimelineSpeed,
  updateAnimationStepAction,
  updateGroup,
  updateAnnotationText,
  updateCloudServiceLabel,
  updateCloudServiceStatus,
  updateEdge,
  updateDocumentTitle,
  type ArchitectureSelection,
  type ArchitectureDocument
} from "../domain/architecture";
import { loadProject, saveProject } from "../infrastructure/storage/localProjectStorage";
import type { Selection, SelectedElement } from "../features/selection/types";
import { generateArchitectureSvg } from "../domain/export/architectureSvg";
import {
  buildCanvasAnimationState,
  buildCanvasAnimationStateAtPlayhead
} from "../features/timeline/canvasAnimationState";
import { useTimelinePlayer } from "../features/timeline/useTimelinePlayer";
import {
  MousePointer2,
  Hand,
  Sun,
  Moon,
  X,
  Undo,
  Redo,
  CopyPlus,
  Copy,
  ClipboardPaste,
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  ArrowLeftRight,
  ArrowUpDown,
  Magnet,
  Link,
  Link2Off,
  Trash2,
  Save,
  FolderOpen,
  Upload,
  Download,
  ImageDown,
  FileText,
  Play,
  HelpCircle,
} from "lucide-react";
import { PresentationMode } from "../features/presentation/PresentationMode";
import { TutorialGuide } from "../features/tutorial/TutorialGuide";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../components/ui/resizable";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const createStarterDocument = () => {
  let document = createArchitectureDocument("Cloud checkout flow");
  const apiGateway = cloudServices.find(
    (service) => service.serviceId === "aws-api-gateway"
  )!;
  const lambda = cloudServices.find((service) => service.serviceId === "aws-lambda")!;
  const dynamodb = cloudServices.find(
    (service) => service.serviceId === "aws-dynamodb"
  )!;

  document = addGroup(document, {
    title: "AWS production account",
    position: { x: 95, y: 80 },
    size: { width: 820, height: 255 },
    accent: "#ff9900"
  });
  document = addCloudService(document, {
    ...apiGateway,
    position: { x: 160, y: 150 }
  });
  document = addCloudService(document, {
    ...lambda,
    position: { x: 420, y: 150 }
  });
  document = addCloudService(document, {
    ...dynamodb,
    position: { x: 680, y: 150 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "POST /orders"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "Write order"
  });
  document = addAnnotation(document, {
    text: "Each step can highlight services, links, or notes.",
    position: { x: 145, y: 285 },
    targetId: document.nodes[0].id
  });
  document = addAnimationStep(document, {
    title: "Receive request",
    actions: [
      { type: "highlight", targetId: document.nodes[0].id, durationMs: 800 },
      { type: "show-annotation", targetId: document.annotations[0].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "Invoke compute",
    actions: [
      { type: "show-edge", targetId: document.edges[0].id, durationMs: 600 },
      { type: "highlight", targetId: document.nodes[1].id, durationMs: 800 }
    ]
  });
  document = addAnimationStep(document, {
    title: "Persist data",
    actions: [
      { type: "show-edge", targetId: document.edges[1].id, durationMs: 600 },
      { type: "highlight", targetId: document.nodes[2].id, durationMs: 800 }
    ]
  });

  return document;
};

export const App = () => {
  const [initialProjectLoad] = useState<ReturnType<typeof loadProject>>(() =>
    loadProject()
  );
  const [document, setDocumentState] = useState<ArchitectureDocument>(() => {
    if (initialProjectLoad.ok && initialProjectLoad.document) {
      return initialProjectLoad.document;
    }

    return createStarterDocument();
  });
  const [past, setPast] = useState<ArchitectureDocument[]>([]);
  const [future, setFuture] = useState<ArchitectureDocument[]>([]);
  const [selection, setSelection] = useState<Selection>({ type: "none" });
  const [selectedElements, setSelectedElements] = useState<SelectedElement[]>([]);
  const [clipboardSelections, setClipboardSelections] = useState<
    ArchitectureSelection[]
  >([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(() =>
    initialProjectLoad.ok ? null : initialProjectLoad.error
  );
  const [autosaveState, setAutosaveState] = useState<
    "dirty" | "saving" | "saved" | "error"
  >("dirty");
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [titleDraft, setTitleDraft] = useState(document.title);
  const [canvasMode, setCanvasMode] = useState<"select" | "pan">("select");
  const [darkMode, setDarkMode] = useState(() =>
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
  );
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const interactionSnapshotRef = useRef<ArchitectureDocument | null>(null);
  const timelinePlayer = useTimelinePlayer({ timeline: document.timeline });

  const clearSelection = () => {
    setSelection({ type: "none" });
    setSelectedElements([]);
  };

  const actionableSelections = useMemo<ArchitectureSelection[]>(() => {
    if (selectedElements.length > 0) {
      return selectedElements;
    }

    if (selection.type === "none") {
      return [];
    }

    return [selection];
  }, [selectedElements, selection]);

  const selectionCount = actionableSelections.length;
  const selectionTypeLabel =
    selectionCount === 1
      ? {
          annotation: "note",
          edge: "link",
          group: "box",
          node: "service"
        }[actionableSelections[0].type]
      : null;
  const selectionSummary =
    selectionCount === 0
      ? "no selection"
      : selectionCount === 1
        ? `1 selected (${selectionTypeLabel})`
        : `${selectionCount} selected (multi)`;
  const canAlignSelection = selectionCount >= 2;
  const canDistributeSelection = selectionCount >= 3;
  const autosaveLabel =
    autosaveState === "saved"
      ? "autosaved"
      : autosaveState === "saving"
        ? "saving"
        : autosaveState === "error"
          ? "save failed"
          : "unsaved changes";

  const commitDocument = (
    updater:
      | ArchitectureDocument
      | ((current: ArchitectureDocument) => ArchitectureDocument)
  ) => {
    setDocumentState((current) => {
      const next =
        typeof updater === "function" ? updater(current) : updater;

      if (next === current) {
        return current;
      }

      setPast((items) => [...items.slice(-29), current]);
      setFuture([]);
      return next;
    });
  };

  const canvasAnimationState = useMemo(
    () =>
      timelinePlayer.isPlaying
        ? buildCanvasAnimationStateAtPlayhead(document, timelinePlayer.playheadMs)
        : buildCanvasAnimationState(document, timelinePlayer.activeStepId),
    [
      document,
      timelinePlayer.activeStepId,
      timelinePlayer.isPlaying,
      timelinePlayer.playheadMs
    ]
  );

  const selectedElementIds = useMemo(
    () => new Set(selectedElements.map((item) => item.id)),
    [selectedElements]
  );

  useEffect(() => {
    setTitleDraft(document.title);
  }, [document.title]);

  useEffect(() => {
    window.document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    setAutosaveState("dirty");
    const timeout = window.setTimeout(() => {
      setAutosaveState("saving");
      const result = saveProject(document);

      if (result.ok) {
        setAutosaveState("saved");
        setStorageError(null);
        return;
      }

      setAutosaveState("error");
      setStorageError(result.error);
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [document]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();

        if (event.shiftKey) {
          redo();
          return;
        }

        undo();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "c") {
        event.preventDefault();
        copySelection();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") {
        event.preventDefault();
        pasteSelection();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicateSelection();
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteSelection();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const undo = () => {
    setPast((items) => {
      const previous = items.at(-1);

      if (!previous) {
        return items;
      }

      setFuture((futureItems) => [document, ...futureItems]);
      setDocumentState(previous);
      clearSelection();
      return items.slice(0, -1);
    });
  };

  const redo = () => {
    setFuture((items) => {
      const next = items[0];

      if (!next) {
        return items;
      }

      setPast((pastItems) => [...pastItems, document]);
      setDocumentState(next);
      clearSelection();
      return items.slice(1);
    });
  };

  const deleteSelection = () => {
    const selections = actionableSelections;

    if (selections.length === 0) {
      return;
    }

    commitDocument((current) =>
      selections.reduce(
        (updated, item) => deleteArchitectureElement(updated, item),
        current
      )
    );
    clearSelection();
  };

  const selectElement = (nextSelection: Selection, additive = false) => {
    if (nextSelection.type === "none") {
      clearSelection();
      return;
    }

    if (!additive) {
      setSelection(nextSelection);
      setSelectedElements([nextSelection]);
      return;
    }

    setSelectedElements((items) => {
      const exists = items.some(
        (item) => item.id === nextSelection.id && item.type === nextSelection.type
      );

      if (exists) {
        const nextItems = items.filter(
          (item) =>
            !(item.id === nextSelection.id && item.type === nextSelection.type)
        );

        setSelection(nextItems.at(-1) ?? { type: "none" });
        return nextItems;
      }

      const nextItems = [...items, nextSelection];
      setSelection(nextSelection);
      return nextItems;
    });
  };

  const selectManyElements = (items: SelectedElement[]) => {
    setSelectedElements(items);
    setSelection(items.at(-1) ?? { type: "none" });
  };

  const duplicateSelection = () => {
    const selections = actionableSelections;

    if (selections.length === 0) {
      return;
    }

    commitDocument((current) => duplicateArchitectureSelection(current, selections));
  };

  const copySelection = () => {
    setClipboardSelections(actionableSelections);
  };

  const pasteSelection = () => {
    if (clipboardSelections.length === 0) {
      return;
    }

    commitDocument((current) =>
      duplicateArchitectureSelection(current, clipboardSelections)
    );
  };

  const alignSelection = (
    mode: "left" | "center-x" | "right" | "top" | "center-y" | "bottom"
  ) => {
    const selections = actionableSelections;

    if (selections.length < 2) {
      return;
    }

    commitDocument((current) =>
      alignArchitectureSelection(current, selections, mode)
    );
  };

  const distributeSelection = (mode: "horizontal" | "vertical") => {
    if (actionableSelections.length < 3) {
      return;
    }

    commitDocument((current) =>
      distributeArchitectureSelection(current, actionableSelections, mode)
    );
  };

  const beginCanvasInteraction = () => {
    interactionSnapshotRef.current ??= document;
  };

  const endCanvasInteraction = () => {
    const snapshot = interactionSnapshotRef.current;
    interactionSnapshotRef.current = null;

    if (!snapshot || snapshot === document) {
      return;
    }

    if (serializeArchitectureDocument(snapshot) === serializeArchitectureDocument(document)) {
      return;
    }

    setPast((items) => [...items.slice(-29), snapshot]);
    setFuture([]);
  };

  const exportProject = () => {
    const blob = new Blob([serializeArchitectureDocument(document)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = `${document.title.toLowerCase().replaceAll(" ", "-")}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = async () => {
    // Set loading state
    window.document.body.style.cursor = "wait";
    
    try {
      // Small delay to let cursor change
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const element = window.document.getElementById("architecture-canvas-grid");
      if (!element) {
        throw new Error("Canvas grid element not found");
      }

      const canvas = await html2canvas(element, {
        backgroundColor: "#f8fafc",
        scale: 1, // 1:1 scale for maximum reliability
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: 2400,
        height: 1600
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.9); // JPEG is often smaller than PNG
      
      // Use positional arguments: 'l' (landscape), 'px' (pixels), [width, height]
      const pdf = new jsPDF('l', 'px', [2400, 1600]);
      
      pdf.addImage(imgData, 'JPEG', 0, 0, 2400, 1600);
      pdf.save(`${document.title.toLowerCase().replaceAll(" ", "-")}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
      alert(`Export failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      window.document.body.style.cursor = "default";
    }
  };


  const importProject = async (file: File) => {
    try {
      const contents = await file.text();
      const imported = deserializeArchitectureDocument(contents);
      commitDocument(imported);
      timelinePlayer.pause();
      timelinePlayer.selectStep(imported.timeline.steps[0]?.id ?? null);
      clearSelection();
      setCanvasInteractionMode("select");
      setImportError(null);
      setStorageError(null);
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error &&
              typeof error === "object" &&
              "message" in error &&
              typeof error.message === "string"
            ? error.message
            : "That file is not a valid architecture JSON export.";

      setImportError(
        message
      );
    }
  };

  const setCanvasInteractionMode = (mode: "select" | "pan") => {
    setCanvasMode(mode);
  };

  const persistProject = () => {
    setAutosaveState("saving");
    const result = saveProject(document);

    if (result.ok) {
      setAutosaveState("saved");
      setStorageError(null);
      return;
    }

    setAutosaveState("error");
    setStorageError(result.error);
  };

  const restoreProject = () => {
    const result = loadProject();

    if (!result.ok) {
      setAutosaveState("error");
      setStorageError(result.error);
      return;
    }

    if (!result.document) {
      return;
    }

    commitDocument(result.document);
    timelinePlayer.pause();
    timelinePlayer.selectStep(result.document.timeline.steps[0]?.id ?? null);
    clearSelection();
    setCanvasInteractionMode("select");
    setStorageError(null);
    setAutosaveState("saved");
  };

  const selectNodeForCanvas = (nodeId: string, additive = false) => {
    selectElement({ type: "node", id: nodeId }, additive);
  };

  return (
    <div className="flex h-screen min-h-0 flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TutorialGuide />
      <header id="toolbar-panel" className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-950">
        <div>
          <input
            className="w-72 rounded-md border border-transparent bg-transparent px-2 py-1 text-base font-semibold outline-none hover:border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:text-white dark:hover:border-slate-700 dark:focus:ring-blue-950"
            value={titleDraft}
            onBlur={() =>
              commitDocument((current) =>
                updateDocumentTitle(current, titleDraft)
              )
            }
            onChange={(event) => setTitleDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur();
              }
            }}
          />
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {document.nodes.length} services · {document.edges.length} links ·{" "}
              {document.timeline.steps.length} steps
            </span>
            <span>· {selectionSummary}</span>
            <span>· {autosaveLabel}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-1 rounded-md border border-slate-300 p-1 dark:border-slate-700">
            <button
              aria-pressed={canvasMode === "select"}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                canvasMode === "select"
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
              onClick={() => setCanvasInteractionMode("select")}
              title="Select"
            >
              <MousePointer2 className="h-4 w-4" />
            </button>
            <button
              aria-pressed={canvasMode === "pan"}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                canvasMode === "pan"
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
              onClick={() => setCanvasInteractionMode("pan")}
              title="Pan"
            >
              <Hand className="h-4 w-4" />
            </button>
          </div>
          <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            {selectionSummary}
          </span>
          <button
            aria-pressed={darkMode}
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
            onClick={() => setDarkMode((current) => !current)}
            title={darkMode ? "Light Mode" : "Dark Mode"}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={selectionCount === 0}
            onClick={clearSelection}
            title="Clear selection"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            disabled={past.length === 0}
            onClick={undo}
            title="Undo"
          >
            <Undo className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            disabled={future.length === 0}
            onClick={redo}
            title="Redo"
          >
            <Redo className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={duplicateSelection}
            title="Duplicate"
          >
            <CopyPlus className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={exportPdf}
            title="Export PDF"
          >
            <FileText className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={copySelection}
            title="Copy"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            disabled={clipboardSelections.length === 0}
            onClick={pasteSelection}
            title="Paste"
          >
            <ClipboardPaste className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1 rounded-md border border-slate-300 px-1 py-1">
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("left")}
              title="Align Left"
            >
              <AlignLeft className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("center-x")}
              title="Align Center Horizontal"
            >
              <AlignCenterHorizontal className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("right")}
              title="Align Right"
            >
              <AlignRight className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("top")}
              title="Align Top"
            >
              <AlignStartVertical className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("center-y")}
              title="Align Center Vertical"
            >
              <AlignCenterVertical className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canAlignSelection}
              onClick={() => alignSelection("bottom")}
              title="Align Bottom"
            >
              <AlignEndVertical className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-slate-300 px-1 py-1">
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canDistributeSelection}
              onClick={() => distributeSelection("horizontal")}
              title="Distribute Horizontal"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
            <button
              className="rounded p-0.5 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!canDistributeSelection}
              onClick={() => distributeSelection("vertical")}
              title="Distribute Vertical"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>
          <label className="flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm font-medium hover:bg-slate-50 cursor-pointer" title="Snap to grid">
            <input
              checked={snapToGrid}
              type="checkbox"
              onChange={(event) => setSnapToGrid(event.target.checked)}
              className="hidden"
            />
            <Magnet className={`h-4 w-4 ${snapToGrid ? "text-blue-600" : "text-slate-400"}`} />
          </label>

          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50 text-red-600 hover:text-red-700"
            onClick={deleteSelection}
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={persistProject}
            title="Save"
          >
            <Save className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={restoreProject}
            title="Load"
          >
            <FolderOpen className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={() => importInputRef.current?.click()}
            title="Import"
          >
            <Upload className="h-4 w-4" />
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50"
            onClick={() => window.dispatchEvent(new CustomEvent("start-tutorial"))}
            title="Tutorial Guide"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            className="rounded-md bg-slate-900 p-1.5 text-sm font-medium text-white hover:bg-slate-700"
            onClick={exportProject}
            title="Export JSON"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            className="rounded-md bg-blue-600 p-1.5 text-sm font-medium text-white hover:bg-blue-500"
            onClick={exportPdf}
            title="Export PDF"
          >
            <FileText className="h-4 w-4" />
          </button>
          <button
            className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 ml-2"
            onClick={() => setIsPresentationMode(true)}
          >
            <Play className="h-4 w-4" />
            Present
          </button>
          <input
            accept="application/json"
            className="hidden"
            ref={importInputRef}
            type="file"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                void importProject(file);
              }

              event.target.value = "";
            }}
          />
        </div>
      </header>
      {importError && (
        <div className="flex shrink-0 items-center justify-between border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          <span>{importError}</span>
          <button
            className="rounded-md border border-red-300 px-2 py-1 text-xs font-semibold"
            onClick={() => setImportError(null)}
          >
            Dismiss
          </button>
        </div>
      )}
      {storageError && (
        <div className="flex shrink-0 items-center justify-between border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          <span>{storageError}</span>
          <button
            className="rounded-md border border-amber-300 px-2 py-1 text-xs font-semibold"
            onClick={() => setStorageError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <ResizablePanelGroup orientation="vertical" className="min-h-0 flex-1">
        <ResizablePanel defaultSize={75} minSize={30}>
          <main className="h-full">
            <ResizablePanelGroup orientation="horizontal">
              <ResizablePanel defaultSize={20} minSize={15} id="palette-panel">
                <PalettePanel
                  services={cloudServices}
                  templates={architectureTemplates}
                  onApplyTemplate={(template) => {
                    const nextDocument = template.createDocument();
                    commitDocument(nextDocument);
                    timelinePlayer.pause();
                    timelinePlayer.selectStep(nextDocument.timeline.steps[0]?.id ?? null);
                    clearSelection();
                  }}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={60} minSize={30} id="canvas-panel">
                <CanvasEditor
                  animationState={canvasAnimationState}
                  document={document}
                  interactionMode={canvasMode}
                  selectedElementIds={selectedElementIds}
                  selection={selection}
                  snapToGrid={snapToGrid}
                  onAddAnnotation={(position) =>
                    commitDocument((current) =>
                      addAnnotation(current, {
                        text: "New annotation",
                        position,
                        targetId: selection.type === "node" ? selection.id : undefined
                      })
                    )
                  }
                  onAddGroup={(position) =>
                    commitDocument((current) =>
                      addGroup(current, {
                        title: "Architecture box",
                        position,
                        size: { width: 540, height: 300 },
                        accent: "#2563eb"
                      })
                    )
                  }
                  onDropGroup={(payload, position) =>
                    commitDocument((current) =>
                      addGroup(current, {
                        title: payload.title,
                        type: payload.type as any,
                        position,
                        size: { width: 540, height: 300 },
                        accent: payload.accent
                      })
                    )
                  }
                  onDropService={(service, position) =>
                    commitDocument((current) => addCloudService(current, { ...service, position }))
                  }
                  onMoveAnnotation={(annotationId, position) =>
                    setDocumentState((current) =>
                      moveAnnotation(current, annotationId, position)
                    )
                  }
                  onMoveEdgeLabel={(edgeId, position) =>
                    setDocumentState((current) => moveEdgeLabel(current, edgeId, position))
                  }
                  onMoveGroup={(groupId, position) =>
                    setDocumentState((current) => moveGroup(current, groupId, position))
                  }
                  onMoveSelection={(delta) =>
                    setDocumentState((current) =>
                      moveArchitectureSelection(current, selectedElements, delta)
                    )
                  }
                  onMoveNode={(nodeId, position) =>
                    setDocumentState((current) => moveCloudService(current, nodeId, position))
                  }
                  onInteractionEnd={endCanvasInteraction}
                  onInteractionStart={beginCanvasInteraction}
                  onResizeGroup={(groupId, size) =>
                    setDocumentState((current) => resizeGroup(current, groupId, size))
                  }
                  onResizeNode={(nodeId, size) =>
                    setDocumentState((current) => resizeCloudService(current, nodeId, size))
                  }
                  onSelect={selectElement}
                  onSelectMany={selectManyElements}
                  onSelectNode={selectNodeForCanvas}
                  onLinkNodes={(sourceId, targetId) =>
                    commitDocument((current) =>
                      linkCloudServices(current, { sourceId, targetId, label: "" })
                    )
                  }
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={20} minSize={15} id="inspector-panel">
                <InspectorPanel
                  activeStepId={timelinePlayer.activeStepId}
                  document={document}
                  selection={selection}
                  onAddActionToStep={(stepId, action) =>
                    commitDocument((current) => addActionToAnimationStep(current, stepId, action))
                  }
                  onCreateStep={(targetId, type) =>
                    commitDocument((current) =>
                      addAnimationStep(current, {
                        title: "New animation step",
                        actions: [{ type, targetId, durationMs: 800 }]
                      })
                    )
                  }
                  onDeleteAction={(stepId, actionId) =>
                    commitDocument((current) =>
                      deleteAnimationStepAction(current, stepId, actionId)
                    )
                  }
                  onDeleteStep={(stepId) =>
                    commitDocument((current) => deleteAnimationStep(current, stepId))
                  }
                  onRenameStep={(stepId, title) =>
                    commitDocument((current) => renameAnimationStep(current, stepId, title))
                  }
                  onUpdateAction={(stepId, actionId, input) =>
                    commitDocument((current) =>
                      updateAnimationStepAction(current, stepId, actionId, input)
                    )
                  }
                  onUpdateAnnotation={(id, text) =>
                    commitDocument((current) => updateAnnotationText(current, id, text))
                  }
                  onUpdateEdge={(id, input) =>
                    commitDocument((current) => updateEdge(current, id, input))
                  }
                  onUpdateGroup={(id, input) =>
                    commitDocument((current) => updateGroup(current, id, input))
                  }
                  onReorderGroup={(id, direction) =>
                    commitDocument((current) => reorderGroup(current, id, direction))
                  }
                  onUpdateNode={(id, label) =>
                    commitDocument((current) => updateCloudServiceLabel(current, id, label))
                  }
                  onUpdateNodeStatus={(id, status) =>
                    commitDocument((current) => updateCloudServiceStatus(current, id, status))
                  }
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </main>
        </ResizablePanel>

        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={25} minSize={10} className="flex flex-col" id="timeline-panel">
          <TimelinePanel
            activeStepId={timelinePlayer.activeStepId}
            isPlaying={timelinePlayer.isPlaying}
            playheadMs={timelinePlayer.playheadMs}
            timeline={document.timeline}
            onAddStep={() =>
              commitDocument((current) =>
                addAnimationStep(current, {
                  title: `Step ${current.timeline.steps.length + 1}`,
                  actions: []
                })
              )
            }
            onDeleteStep={(stepId) =>
              commitDocument((current) => deleteAnimationStep(current, stepId))
            }
            onMoveStep={(stepId, direction) =>
              commitDocument((current) => reorderAnimationStep(current, stepId, direction))
            }
            onNextStep={timelinePlayer.nextStep}
            onPlayToggle={timelinePlayer.togglePlay}
            onPreviousStep={timelinePlayer.previousStep}
            onRenameStep={(stepId, title) =>
              commitDocument((current) => renameAnimationStep(current, stepId, title))
            }
            onSelectStep={timelinePlayer.selectStep}
            onSetLoopMode={(loopMode) =>
              commitDocument((current) => setTimelineLoopMode(current, loopMode))
            }
            onSetSpeed={(speed) => commitDocument((current) => setTimelineSpeed(current, speed))}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
      {isPresentationMode && (
        <PresentationMode
          animationState={canvasAnimationState}
          document={document}
          isPlaying={timelinePlayer.isPlaying}
          onClose={() => {
            timelinePlayer.pause();
            setIsPresentationMode(false);
          }}
          onNextStep={timelinePlayer.nextStep}
          onPrevStep={timelinePlayer.previousStep}
          onTogglePlay={timelinePlayer.togglePlay}
        />
      )}
    </div>
  );
};
