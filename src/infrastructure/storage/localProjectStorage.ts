import type { ArchitectureDocument } from "../../domain/architecture";
import { deserializeArchitectureDocument } from "../../domain/architecture";

const storageKey = "cloud-architecture-animator.document";

type SaveProjectResult =
  | { ok: true }
  | { ok: false; error: string };

type LoadProjectResult =
  | { ok: true; document: ArchitectureDocument | null }
  | { ok: false; error: string };

const getErrorMessage = (fallback: string, error: unknown) => {
  if (error instanceof Error && error.message.trim()) {
    const normalizedMessage = /[.!?]$/.test(error.message.trim())
      ? error.message.trim()
      : `${error.message.trim()}.`;

    return `${fallback}: ${normalizedMessage}`;
  }

  return `${fallback}.`;
};

export const saveProject = (document: ArchitectureDocument): SaveProjectResult => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(document));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: getErrorMessage(
        "Unable to save project in this browser",
        error
      )
    };
  }
};

export const loadProject = (): LoadProjectResult => {
  let saved: string | null;

  try {
    saved = window.localStorage.getItem(storageKey);
  } catch (error) {
    return {
      ok: false,
      error: getErrorMessage(
        "Unable to access saved projects in this browser",
        error
      )
    };
  }

  if (!saved) {
    return {
      ok: true,
      document: null
    };
  }

  try {
    return {
      ok: true,
      document: deserializeArchitectureDocument(saved)
    };
  } catch (error) {
    return {
      ok: false,
      error: getErrorMessage(
        "Unable to load the saved project from this browser",
        error
      )
    };
  }
};
