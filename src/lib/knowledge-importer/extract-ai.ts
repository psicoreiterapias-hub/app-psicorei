import OpenAI from "openai";

import { type KnowledgeExtraction, KnowledgeExtractionSchema } from "./schemas";
import { chunkText } from "./utils";

const SYSTEM_PROMPT = `Eres un extractor de conocimiento para Psicorei, un sistema de bienestar basado en biomagnetismo.

Tu tarea es leer fragmentos de un manual terapéutico en PDF y extraer información ESTRUCTURADA en JSON.

Extrae:
1. symptoms — síntomas mencionados (label_user = texto claro para cuestionario)
2. patterns — cada "posible problema de salud" o condición descrita en el manual, con:
   - internal_reference: nombre/descripción tal como aparece en el manual (solo uso interno terapeuta)
   - wellness_area: área de bienestar orientada al usuario (ej: "Equilibrio digestivo", "Bienestar emocional")
   - user_description: descripción amable para el usuario SIN diagnosticar ni nombrar enfermedades de forma alarmista
   - therapist_notes: observaciones del manual para el terapeuta
   - linked_symptoms: labels de síntomas relacionados (deben coincidir con symptoms.label_user)
   - biomagnetic_pairs: pares biomagnéticos (point_a, point_b, observations, therapist_recommendations)
   - user_recommendations: hábitos, alimentación o estilo de vida orientativos (type: habit|nutrition|lifestyle|disclaimer)

Reglas:
- NO inventes información que no esté en el texto.
- Si un campo no aparece, omítelo o déjalo vacío.
- Consolida duplicados obvios.
- Responde SOLO con JSON válido según el schema.
- Idioma: español.`;

const JSON_SCHEMA = {
  type: "object",
  properties: {
    symptoms: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label_user: { type: "string" },
          label_internal: { type: ["string", "null"] },
          category: { type: ["string", "null"] },
          aliases: { type: "array", items: { type: "string" } },
        },
        required: ["label_user"],
        additionalProperties: false,
      },
    },
    patterns: {
      type: "array",
      items: {
        type: "object",
        properties: {
          internal_reference: { type: "string" },
          wellness_area: { type: "string" },
          user_description: { type: "string" },
          priority_weight: { type: "number" },
          therapist_notes: { type: ["string", "null"] },
          linked_symptoms: { type: "array", items: { type: "string" } },
          biomagnetic_pairs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                pair_code: { type: ["string", "null"] },
                point_a: { type: "string" },
                point_b: { type: "string" },
                duration_minutes: { type: ["integer", "null"] },
                observations: { type: ["string", "null"] },
                therapist_recommendations: { type: ["string", "null"] },
              },
              required: ["point_a", "point_b"],
              additionalProperties: false,
            },
          },
          user_recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: {
                  type: "string",
                  enum: ["habit", "nutrition", "lifestyle", "disclaimer"],
                },
                title: { type: "string" },
                body: { type: "string" },
                priority: { type: "integer" },
              },
              required: ["type", "title", "body"],
              additionalProperties: false,
            },
          },
        },
        required: ["internal_reference", "wellness_area", "user_description"],
        additionalProperties: false,
      },
    },
    extraction_notes: { type: ["string", "null"] },
  },
  required: ["symptoms", "patterns"],
  additionalProperties: false,
} as const;

export async function extractKnowledgeWithAi(
  pdfText: string,
  model = process.env.OPENAI_MODEL ?? "gpt-4o-mini"
): Promise<{ extraction: KnowledgeExtraction; model: string }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY no configurada");
  }

  const openai = new OpenAI({ apiKey });
  const chunks = chunkText(pdfText);
  const merged: KnowledgeExtraction = {
    symptoms: [],
    patterns: [],
    extraction_notes: "",
  };

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    let completion;
    try {
      completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Fragmento ${i + 1}/${chunks.length} del manual:\n\n${chunk}`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "knowledge_extraction",
            strict: false,
            schema: JSON_SCHEMA,
          },
        },
        temperature: 0.1,
      });
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 429) {
        throw new Error(
          "Cuota de OpenAI agotada. Revisa facturación en platform.openai.com (Settings → Billing) y agrega créditos o un método de pago."
        );
      }
      if (status === 401) {
        throw new Error("OPENAI_API_KEY inválida o revocada.");
      }
      throw err;
    }

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error(`IA no devolvió extracción válida en fragmento ${i + 1}`);
    }

    let parsed: KnowledgeExtraction;
    try {
      parsed = KnowledgeExtractionSchema.parse(JSON.parse(content));
    } catch {
      throw new Error(`JSON inválido de IA en fragmento ${i + 1}`);
    }

    merged.symptoms.push(...parsed.symptoms);
    merged.patterns.push(...parsed.patterns);
    if (parsed.extraction_notes) {
      merged.extraction_notes = [merged.extraction_notes, parsed.extraction_notes]
        .filter(Boolean)
        .join("\n");
    }
  }

  const deduped = dedupeExtraction(merged);
  return { extraction: KnowledgeExtractionSchema.parse(deduped), model };
}

function dedupeExtraction(data: KnowledgeExtraction): KnowledgeExtraction {
  const symptomMap = new Map<string, (typeof data.symptoms)[0]>();
  for (const s of data.symptoms) {
    const key = s.label_user.trim().toLowerCase();
    if (!symptomMap.has(key)) symptomMap.set(key, s);
  }

  const patternMap = new Map<string, (typeof data.patterns)[0]>();
  for (const p of data.patterns) {
    const key = p.internal_reference.trim().toLowerCase();
    const existing = patternMap.get(key);
    if (!existing) {
      patternMap.set(key, p);
      continue;
    }
    existing.biomagnetic_pairs.push(...p.biomagnetic_pairs);
    existing.linked_symptoms.push(...p.linked_symptoms);
    existing.user_recommendations.push(...p.user_recommendations);
    if (p.therapist_notes) {
      existing.therapist_notes = [existing.therapist_notes, p.therapist_notes]
        .filter(Boolean)
        .join("\n");
    }
  }

  return {
    symptoms: [...symptomMap.values()],
    patterns: [...patternMap.values()],
    extraction_notes: data.extraction_notes,
  };
}
