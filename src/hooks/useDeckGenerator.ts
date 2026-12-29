import { useCallback, useState } from "react";
import { useT } from "../i18n/useT";
import type { ByokConfig, GeneratorMode } from "../schemas/appSchema";
import type {
  EngineType,
  GradeLevel,
  InteractiveDeck,
} from "../schemas/deckSchema";
import {
  generateByokDeck,
  generateDemoDeck,
  generateProxyDeck,
  type GeneratorInput,
} from "../utils/aiGenerator";
import { trackDeckGenerated } from "../utils/analytics";
import { detectPromptPii } from "../utils/piiGuard";
import { playClick, playCorrect } from "../utils/soundEngine";

export interface GenerationError {
  message: string;
  details?: string;
  isPiiBlock?: boolean;
}

export interface UseDeckGeneratorOptions {
  byokConfig: ByokConfig;
  soundMuted: boolean;
  onModeChange?: (mode: GeneratorMode) => void;
  onDeckReady: (deck: InteractiveDeck, matchedSubject: string, modeUsed: GeneratorMode) => void;
}

export function useDeckGenerator({
  byokConfig,
  soundMuted,
  onModeChange,
  onDeckReady,
}: UseDeckGeneratorOptions) {
  const { t } = useT();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStepIndex, setGenerationStepIndex] = useState(0);
  const [generationStepLabel, setGenerationStepLabel] = useState("");
  const [generationError, setGenerationError] = useState<GenerationError | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const clearError = useCallback(() => setGenerationError(null), []);
  const clearStatus = useCallback(() => setStatusBanner(null), []);

  const generate = useCallback(
    async (
      input: {
        engineType: EngineType;
        gradeLevel: GradeLevel;
        topicOrPassage: string;
        standardCode: string;
      },
      overrideMode?: GeneratorMode,
    ): Promise<InteractiveDeck | null> => {
      const modeToUse: GeneratorMode = overrideMode ?? byokConfig.mode;
      if (overrideMode !== undefined && onModeChange !== undefined) {
        onModeChange(overrideMode);
      }

      setGenerationError(null);
      setStatusBanner(null);

      const piiIssues = detectPromptPii(input.topicOrPassage);
      if (piiIssues.length > 0) {
        setGenerationError({
          message: t(
            "Blocked before generating: lesson text contains potential student PII.",
            "已拦截生成：课文内容包含疑似学生隐私信息。",
          ),
          details: piiIssues.join(" "),
          isPiiBlock: true,
        });
        return null;
      }

      playClick(soundMuted);
      setIsGenerating(true);
      setGenerationStepIndex(0);
      setGenerationStepLabel(
        t("Starting Zero-PII deck generator...", "正在启动零隐私课件生成器..."),
      );

      const onProgress = (idx: number, label: string) => {
        setGenerationStepIndex(idx);
        setGenerationStepLabel(label);
      };

      const genInput: GeneratorInput = {
        engineType: input.engineType,
        gradeLevel: input.gradeLevel,
        topicOrPassage: input.topicOrPassage,
        standardCode: input.standardCode,
      };

      try {
        const result =
          modeToUse === "byok"
            ? await generateByokDeck(genInput, byokConfig, onProgress)
            : modeToUse === "proxy"
              ? await generateProxyDeck(genInput, onProgress)
              : await generateDemoDeck(genInput, onProgress);

        if (!result.ok) {
          setGenerationError({
            message: result.error,
            details: result.details,
          });
          return null;
        }

        playCorrect(soundMuted);
        trackDeckGenerated({
          engineType: result.deck.engineType,
          gradeLevel: result.deck.gradeLevel,
          mode: modeToUse,
        });
        setStatusBanner(
          t(
            `Generated "${result.deck.title}" (${result.matchedSubject})!`,
            `已生成「${result.deck.title}」（${result.matchedSubject}）！`,
          ),
        );
        onDeckReady(result.deck, result.matchedSubject, modeToUse);
        return result.deck;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unexpected error";
        setGenerationError({
          message: t(
            "Could not complete generation. Try Demo Mode instead.",
            "生成未完成，请尝试切换到 Demo 模式。",
          ),
          details: msg,
        });
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [byokConfig, soundMuted, onModeChange, onDeckReady, t],
  );

  return {
    isGenerating,
    generationStepIndex,
    generationStepLabel,
    generationError,
    setGenerationError,
    statusBanner,
    setStatusBanner,
    clearError,
    clearStatus,
    generate,
  };
}
