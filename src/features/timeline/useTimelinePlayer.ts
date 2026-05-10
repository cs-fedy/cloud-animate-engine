import { useEffect, useMemo, useRef, useState } from "react";
import type { AnimationTimeline } from "../../domain/architecture";
import {
  buildTimelineStepWindows,
  normalizeAnimationTimeline,
  type ScheduledAnimationStep
} from "./timelineSchedule";

type UseTimelinePlayerOptions = {
  initialPlaying?: boolean;
  initialStepId?: string | null;
  timeline: AnimationTimeline;
};

type TimelinePlayhead = {
  ended: boolean;
  playheadMs: number;
};

const mapPlayhead = (
  elapsedMs: number,
  totalDurationMs: number,
  loopMode: NonNullable<AnimationTimeline["loopMode"]>
): TimelinePlayhead => {
  if (totalDurationMs <= 0) {
    return {
      ended: true,
      playheadMs: 0
    };
  }

  if (loopMode === "repeat") {
    return {
      ended: false,
      playheadMs: elapsedMs % totalDurationMs
    };
  }

  if (loopMode === "ping-pong") {
    const cycleDurationMs = totalDurationMs * 2;
    const cyclePositionMs = elapsedMs % cycleDurationMs;

    return {
      ended: false,
      playheadMs:
        cyclePositionMs <= totalDurationMs
          ? cyclePositionMs
          : cycleDurationMs - cyclePositionMs
    };
  }

  if (elapsedMs >= totalDurationMs) {
    return {
      ended: true,
      playheadMs: totalDurationMs
    };
  }

  return {
    ended: false,
    playheadMs: Math.max(0, elapsedMs)
  };
};

const getInitialStepId = (
  requestedStepId: string | null | undefined,
  stepWindows: ScheduledAnimationStep[]
) => {
  if (requestedStepId && stepWindows.some((step) => step.stepId === requestedStepId)) {
    return requestedStepId;
  }

  return stepWindows[0]?.stepId ?? null;
};

const getStepStartMs = (stepId: string | null, stepWindows: ScheduledAnimationStep[]) =>
  stepWindows.find((step) => step.stepId === stepId)?.startMs ?? 0;

const getStepIdAtPlayhead = (
  playheadMs: number,
  stepWindows: ScheduledAnimationStep[]
) => {
  if (stepWindows.length === 0) {
    return null;
  }

  const matchingStep = stepWindows.find((step, index) => {
    const isLastStep = index === stepWindows.length - 1;

    return isLastStep
      ? playheadMs <= step.endMs
      : playheadMs >= step.startMs && playheadMs < step.endMs;
  });

  return matchingStep?.stepId ?? stepWindows.at(-1)?.stepId ?? null;
};

export const useTimelinePlayer = ({
  initialPlaying = false,
  initialStepId,
  timeline
}: UseTimelinePlayerOptions) => {
  const normalizedTimeline = useMemo(
    () => normalizeAnimationTimeline(timeline),
    [timeline]
  );
  const stepWindows = useMemo(
    () => buildTimelineStepWindows(normalizedTimeline),
    [normalizedTimeline]
  );
  const totalDurationMs = stepWindows.at(-1)?.endMs ?? 0;

  const [activeStepId, setActiveStepId] = useState<string | null>(() =>
    getInitialStepId(initialStepId, stepWindows)
  );
  const [isPlaying, setIsPlaying] = useState(initialPlaying);
  const [playheadMs, setPlayheadMs] = useState(() =>
    getStepStartMs(getInitialStepId(initialStepId, stepWindows), stepWindows)
  );
  const activeStepIdRef = useRef<string | null>(activeStepId);
  const playbackBasePlayheadMsRef = useRef(0);
  const playbackStartedAtMsRef = useRef<number | null>(null);

  const resetPlaybackFromStep = (stepId: string | null) => {
    const nextPlayheadMs = getStepStartMs(stepId, stepWindows);
    activeStepIdRef.current = stepId;
    playbackBasePlayheadMsRef.current = nextPlayheadMs;
    playbackStartedAtMsRef.current = null;
    setActiveStepId(stepId);
    setPlayheadMs(nextPlayheadMs);
  };

  useEffect(() => {
    activeStepIdRef.current = activeStepId;
  }, [activeStepId]);

  useEffect(() => {
    const nextStepId = getInitialStepId(activeStepIdRef.current ?? initialStepId, stepWindows);
    resetPlaybackFromStep(nextStepId);

    if (stepWindows.length === 0) {
      setIsPlaying(false);
    }
  }, [initialStepId, stepWindows]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    if (stepWindows.length === 0 || totalDurationMs <= 0) {
      setIsPlaying(false);
      return;
    }

    let frameHandle = 0;

    const tick = (timestamp: number) => {
      if (playbackStartedAtMsRef.current === null) {
        playbackStartedAtMsRef.current = timestamp;
      }

      const elapsedMs =
        playbackBasePlayheadMsRef.current +
        (timestamp - playbackStartedAtMsRef.current) * normalizedTimeline.speed;
      const playback = mapPlayhead(
        elapsedMs,
        totalDurationMs,
        normalizedTimeline.loopMode
      );
      const nextStepId = getStepIdAtPlayhead(playback.playheadMs, stepWindows);
      setPlayheadMs(playback.playheadMs);

      if (nextStepId !== activeStepIdRef.current) {
        activeStepIdRef.current = nextStepId;
        setActiveStepId(nextStepId);
      }

      if (playback.ended) {
        playbackBasePlayheadMsRef.current = playback.playheadMs;
        playbackStartedAtMsRef.current = null;
        setPlayheadMs(playback.playheadMs);
        setIsPlaying(false);
        return;
      }

      playbackBasePlayheadMsRef.current = playback.playheadMs;
      playbackStartedAtMsRef.current = timestamp;

      frameHandle = requestAnimationFrame(tick);
    };

    frameHandle = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameHandle);
    };
  }, [
    isPlaying,
    normalizedTimeline.loopMode,
    normalizedTimeline.speed,
    stepWindows,
    totalDurationMs
  ]);

  const togglePlay = () => {
    setIsPlaying((current) => !current);
  };

  const pause = () => {
    setIsPlaying(false);
  };

  const selectStep = (stepId: string | null) => {
    resetPlaybackFromStep(stepId);
  };

  const selectStepByOffset = (offset: number) => {
    if (stepWindows.length === 0) {
      return;
    }

    const currentIndex = stepWindows.findIndex((step) => step.stepId === activeStepId);
    const safeCurrentIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = safeCurrentIndex + offset;

    if (nextIndex >= stepWindows.length) {
      if (normalizedTimeline.loopMode === "none") {
        setIsPlaying(false);
        return;
      }

      resetPlaybackFromStep(stepWindows[0].stepId);
      return;
    }

    if (nextIndex < 0) {
      resetPlaybackFromStep(stepWindows[0].stepId);
      return;
    }

    resetPlaybackFromStep(stepWindows[nextIndex].stepId);
  };

  return {
    activeStepId,
    isPlaying,
    pause,
    playheadMs,
    selectStep,
    togglePlay,
    nextStep: () => selectStepByOffset(1),
    previousStep: () => selectStepByOffset(-1)
  };
};
