import { useCallback, useState } from "react";
import {
  anonymizeRosterDraft,
  generateAnonymousNicknames,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import { playClick } from "../utils/soundEngine";

export interface UseRosterEditorOptions {
  initialText?: string;
  soundMuted?: boolean;
}

export function useRosterEditor({
  initialText = "",
  soundMuted = false,
}: UseRosterEditorOptions = {}) {
  const [draft, setDraft] = useState(initialText);
  const [violations, setViolations] = useState<PiiViolation[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const clearViolations = useCallback(() => {
    setViolations([]);
  }, []);

  const validateAndApply = useCallback(
    (onValid: (names: string[]) => void, rawOverride?: string): boolean => {
      const target = rawOverride ?? draft;
      setSavedNotice(null);
      const result = validateRosterLines(target);
      if (!result.ok) {
        setViolations(result.violations);
        return false;
      }
      setViolations([]);
      onValid(result.names);
      return true;
    },
    [draft],
  );

  const insertAnonymous = useCallback(
    (count = 8, exclude: readonly string[] = []) => {
      const aliases = generateAnonymousNicknames(count, exclude);
      setDraft(aliases.join("\n"));
      setViolations([]);
      playClick(soundMuted);
      return aliases;
    },
    [soundMuted],
  );

  const autoAnonymize = useCallback(() => {
    const cleaned = anonymizeRosterDraft(draft);
    setDraft(cleaned);
    const recheck = validateRosterLines(cleaned);
    setViolations(recheck.ok ? [] : recheck.violations);
    playClick(soundMuted);
    return cleaned;
  }, [draft, soundMuted]);

  const resetDraft = useCallback((nextText: string) => {
    setDraft(nextText);
    setViolations([]);
    setSavedNotice(null);
  }, []);

  return {
    draft,
    setDraft,
    violations,
    setViolations,
    savedNotice,
    setSavedNotice,
    validateAndApply,
    insertAnonymous,
    autoAnonymize,
    clearViolations,
    resetDraft,
  };
}
