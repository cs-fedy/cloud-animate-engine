import { Play, Pause, SkipBack, SkipForward, X } from "lucide-react";
import type { ArchitectureDocument } from "../../domain/architecture";
import { CanvasEditor } from "../canvas/CanvasEditor";
import type { CanvasAnimationState } from "../timeline/canvasAnimationState";

type PresentationModeProps = {
  animationState: CanvasAnimationState;
  document: ArchitectureDocument;
  isPlaying: boolean;
  onClose: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onTogglePlay: () => void;
};

export const PresentationMode = ({
  animationState,
  document,
  isPlaying,
  onClose,
  onNextStep,
  onPrevStep,
  onTogglePlay
}: PresentationModeProps) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900">
      <div className="relative flex-1 min-h-0">
        <CanvasEditor
          animationState={animationState}
          document={document}
          interactionMode="pan"
          selectedElementIds={new Set()}
          selection={{ type: "none" }}
          snapToGrid={false}
          onAddAnnotation={() => {}}
          onAddGroup={() => {}}
          onDropGroup={() => {}}
          onDropService={() => {}}
          onInteractionEnd={() => {}}
          onInteractionStart={() => {}}
          onMoveAnnotation={() => {}}
          onMoveEdgeLabel={() => {}}
          onMoveGroup={() => {}}
          onMoveNode={() => {}}
          onMoveSelection={() => {}}
          onResizeGroup={() => {}}
          onResizeNode={() => {}}
          onSelect={() => {}}
          onSelectMany={() => {}}
          onSelectNode={() => {}}
          onLinkNodes={() => {}}
        />
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-full border border-slate-700 bg-slate-800/90 p-2 shadow-2xl backdrop-blur">
        <button
          className="flex size-10 items-center justify-center rounded-full text-slate-300 transition hover:bg-slate-700 hover:text-white"
          onClick={onPrevStep}
          title="Previous Step"
        >
          <SkipBack className="size-5" />
        </button>
        <button
          className="flex size-12 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500"
          onClick={onTogglePlay}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause className="size-6" /> : <Play className="size-6 ml-1" />}
        </button>
        <button
          className="flex size-10 items-center justify-center rounded-full text-slate-300 transition hover:bg-slate-700 hover:text-white"
          onClick={onNextStep}
          title="Next Step"
        >
          <SkipForward className="size-5" />
        </button>
        <div className="mx-2 h-6 w-px bg-slate-700" />
        <button
          className="flex size-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-900/30 hover:text-red-400"
          onClick={onClose}
          title="Exit Presentation"
        >
          <X className="size-5" />
        </button>
      </div>
    </div>
  );
};
