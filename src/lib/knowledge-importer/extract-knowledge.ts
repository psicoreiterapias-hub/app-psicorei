import { extractKnowledgeWithAi } from "./extract-ai";
import { extractGoizPairsGuide, isGoizPairsGuide } from "./extract-goiz-guide";
import { extractKnowledgeLocal } from "./extract-local";
import type { KnowledgeExtraction } from "./schemas";

export type ExtractorMode = "local" | "ai" | "auto";

function extractLocal(pdfText: string): KnowledgeExtraction {
  if (isGoizPairsGuide(pdfText)) {
    return extractGoizPairsGuide(pdfText);
  }
  return extractKnowledgeLocal(pdfText);
}

function resolveMode(): ExtractorMode {
  const env = process.env.KNOWLEDGE_EXTRACTOR?.toLowerCase();
  if (env === "local" || env === "ai" || env === "auto") return env;
  return process.env.OPENAI_API_KEY ? "auto" : "local";
}

function isQuotaError(err: unknown): boolean {
  const status = (err as { status?: number }).status;
  if (status === 429) return true;
  const message = err instanceof Error ? err.message : String(err);
  return /429|quota|billing/i.test(message);
}

/** Extract structured knowledge from manual text (local rules and/or OpenAI). */
export async function extractKnowledge(
  pdfText: string
): Promise<{ extraction: KnowledgeExtraction; model: string }> {
  const mode = resolveMode();

  if (mode === "local") {
    return {
      extraction: extractLocal(pdfText),
      model: isGoizPairsGuide(pdfText) ? "goiz-guide-v1" : "local-heuristic-v1",
    };
  }

  if (mode === "ai") {
    return extractKnowledgeWithAi(pdfText);
  }

  // auto: try OpenAI when configured; fall back to local on quota errors
  if (!process.env.OPENAI_API_KEY) {
    return {
      extraction: extractLocal(pdfText),
      model: isGoizPairsGuide(pdfText) ? "goiz-guide-v1" : "local-heuristic-v1",
    };
  }

  try {
    return await extractKnowledgeWithAi(pdfText);
  } catch (err) {
    if (isQuotaError(err)) {
      const extraction = extractLocal(pdfText);
      return {
        extraction: {
          ...extraction,
          extraction_notes: [
            extraction.extraction_notes,
            "OpenAI sin cuota — se usó extracción local automática.",
          ]
            .filter(Boolean)
            .join("\n"),
        },
        model: isGoizPairsGuide(pdfText)
          ? "goiz-guide-v1 (fallback)"
          : "local-heuristic-v1 (fallback)",
      };
    }
    throw err;
  }
}

export function getExtractorLabel(): string {
  const mode = resolveMode();
  if (mode === "local") return "Analizar manual (local)";
  if (mode === "ai") return "Analizar con IA";
  return process.env.OPENAI_API_KEY ? "Analizar manual" : "Analizar manual (local)";
}
