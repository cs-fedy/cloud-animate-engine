import type { AnimationLoopMode, AnimationTimeline } from "../../domain/architecture";
import { buildTimelineStepWindows, normalizeAnimationTimeline } from "./timelineSchedule";
import {
  Plus,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  ArrowUp,
  ArrowDown
} from "lucide-react";

type TimelinePanelProps = {
  activeStepId: string | null;
  isPlaying: boolean;
  playheadMs: number;
  timeline: AnimationTimeline;
  onAddStep: () => void;
  onDeleteStep: (stepId: string) => void;
  onMoveStep: (stepId: string, direction: "forward" | "backward") => void;
  onNextStep: () => void;
  onPlayToggle: () => void;
  onPreviousStep: () => void;
  onRenameStep: (stepId: string, title: string) => void;
  onSelectStep: (stepId: string) => void;
  onSetLoopMode: (loopMode: AnimationLoopMode) => void;
  onSetSpeed: (speed: number) => void;
};

export const TimelinePanel = ({
  activeStepId,
  isPlaying,
  playheadMs,
  timeline,
  onAddStep,
  onDeleteStep,
  onMoveStep,
  onNextStep,
  onPlayToggle,
  onPreviousStep,
  onRenameStep,
  onSelectStep,
  onSetLoopMode,
  onSetSpeed
}: TimelinePanelProps) => {
  const loopMode = timeline.loopMode ?? (timeline.loop ? "repeat" : "none");
  const stepWindows = buildTimelineStepWindows(normalizeAnimationTimeline(timeline));
  const totalDurationMs = Math.max(1, stepWindows.at(-1)?.endMs ?? 0);
  const playheadOffset = Math.min(100, Math.max(0, (playheadMs / totalDurationMs) * 100));
  const rulerMarks = Array.from({ length: 6 }, (_, index) => {
    const value = Math.round((totalDurationMs / 5) * index);

    return {
      label: formatTimelineTime(value),
      offset: `${index * 20}%`
    };
  });

  return (
    <footer
      aria-label="Timeline editor"
      className="grid h-72 shrink-0 grid-cols-[300px_minmax(0,1fr)] border-t border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
      role="region"
    >
      <div className="border-r border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Timeline</h2>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              {formatTimelineTime(playheadMs)} / {formatTimelineTime(totalDurationMs)}
            </p>
          </div>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            onClick={onAddStep}
            title="Add step"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
            onClick={onPreviousStep}
            title="Previous step"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            className="rounded-md bg-slate-950 p-1.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
            onClick={onPlayToggle}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            className="rounded-md border border-slate-300 p-1.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
            onClick={onNextStep}
            title="Next step"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 space-y-3">
          <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300">
            <span>Loop mode</span>
            <select
              className="w-36 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
              value={loopMode}
              onChange={(event) =>
                onSetLoopMode(event.target.value as AnimationLoopMode)
              }
            >
              <option value="none">None</option>
              <option value="repeat">Repeat</option>
              <option value="ping-pong">Ping-pong</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300">
            Speed
            <input
              className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
              max="3"
              min="0.25"
              step="0.25"
              type="number"
              value={timeline.speed}
              onChange={(event) => onSetSpeed(Number(event.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="min-w-0 overflow-x-auto p-4">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-[220px_minmax(680px,1fr)] border-b border-slate-200 pb-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="font-semibold uppercase">Layers</div>
            <div className="relative h-8 border-l border-slate-200 dark:border-slate-800">
              {rulerMarks.map((mark) => (
                <div
                  className="absolute top-0 h-full border-l border-slate-200 pl-2 font-mono dark:border-slate-800"
                  key={mark.offset}
                  style={{ left: mark.offset }}
                >
                  {mark.label}
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div
              aria-label={`Playhead at ${formatTimelineTime(playheadMs)}`}
              className="absolute bottom-0 top-0 z-20 w-px bg-blue-600 dark:bg-blue-400"
              style={{ left: `calc(220px + (100% - 220px) * ${playheadOffset / 100})` }}
            >
              <span className="absolute -left-10 -top-6 rounded bg-blue-600 px-2 py-1 font-mono text-[11px] font-semibold text-white dark:bg-blue-400 dark:text-slate-950">
                {formatTimelineTime(playheadMs)}
              </span>
            </div>
            {stepWindows.map((stepWindow) => {
              const step = timeline.steps.find((item) => item.id === stepWindow.stepId);
              const isActive = activeStepId === stepWindow.stepId;

              return (
                <div
                  className={`grid min-h-20 grid-cols-[220px_minmax(680px,1fr)] border-b border-slate-200 dark:border-slate-800 ${
                    isActive ? "bg-blue-50/70 dark:bg-blue-950/30" : ""
                  }`}
                  key={stepWindow.stepId}
                >
                  <div className="flex min-w-0 flex-col justify-center gap-2 border-r border-slate-200 py-3 pr-3 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        aria-label={`Select ${stepWindow.title}`}
                        className="min-w-0 text-left"
                        onClick={() => onSelectStep(stepWindow.stepId)}
                      >
                        <span className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                          Step {stepWindow.stepOrder}
                        </span>
                        <span className="block truncate text-sm font-semibold text-slate-950 dark:text-white">
                          {stepWindow.title}
                        </span>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          aria-label={`Move ${stepWindow.title} backward`}
                          className="rounded p-1 text-xs font-semibold text-slate-500 hover:bg-white dark:text-slate-400 dark:hover:bg-slate-900"
                          onClick={() => onMoveStep(stepWindow.stepId, "backward")}
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          aria-label={`Move ${stepWindow.title} forward`}
                          className="rounded p-1 text-xs font-semibold text-slate-500 hover:bg-white dark:text-slate-400 dark:hover:bg-slate-900"
                          onClick={() => onMoveStep(stepWindow.stepId, "forward")}
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {step && (
                      <input
                        aria-label={`Rename ${stepWindow.title}`}
                        className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-slate-800 outline-none focus:border-blue-300 focus:bg-white dark:text-slate-200 dark:focus:border-blue-700 dark:focus:bg-slate-900"
                        value={step.title}
                        onChange={(event) =>
                          onRenameStep(stepWindow.stepId, event.target.value)
                        }
                        onFocus={() => onSelectStep(stepWindow.stepId)}
                      />
                    )}
                  </div>
                  <div className="relative py-3">
                    <div className="absolute inset-y-0 left-0 right-0 bg-[linear-gradient(to_right,var(--color-slate-200)_1px,transparent_1px)] bg-[length:20%_100%] dark:bg-[linear-gradient(to_right,var(--color-slate-800)_1px,transparent_1px)]" />
                    <div
                      className="absolute top-3 h-[calc(100%-1.5rem)] rounded-sm border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                      style={{
                        left: `${(stepWindow.startMs / totalDurationMs) * 100}%`,
                        width: `${Math.max(1, ((stepWindow.endMs - stepWindow.startMs) / totalDurationMs) * 100)}%`
                      }}
                    />
                    <div className="relative space-y-2 px-2">
                      {stepWindow.actions.map((action) => (
                        <button
                          className="flex h-7 items-center justify-between rounded-sm bg-blue-600 px-2 text-left text-xs font-semibold text-white transition hover:bg-blue-500 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
                          key={action.actionId}
                          onClick={() => onSelectStep(stepWindow.stepId)}
                          style={{
                            marginLeft: `${(action.startMs / totalDurationMs) * 100}%`,
                            width: `${Math.max(7, ((action.endMs - action.startMs) / totalDurationMs) * 100)}%`
                          }}
                        >
                          <span className="truncate">{action.action.type}</span>
                          <span className="font-mono text-[10px] opacity-80">
                            {action.action.durationMs}ms
                          </span>
                        </button>
                      ))}
                      {stepWindow.actions.length === 0 && (
                        <div className="h-7 rounded-sm border border-dashed border-slate-300 px-2 py-1 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                          Empty step
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {timeline.steps.length > 0 && (
            <div className="mt-3 flex items-center justify-end">
              <button
                className="rounded-md border border-red-300 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                onClick={() => activeStepId && onDeleteStep(activeStepId)}
              >
                Delete selected step
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

const formatTimelineTime = (ms: number) => {
  const safeMs = Math.max(0, Math.round(ms));
  const seconds = Math.floor(safeMs / 1000);
  const milliseconds = safeMs % 1000;

  return `00:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
};
