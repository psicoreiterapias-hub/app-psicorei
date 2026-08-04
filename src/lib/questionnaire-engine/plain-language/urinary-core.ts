/**
 * Common urinary / intimate-area questions — always in urinary section.
 */
import { childQuestion } from "./simple-question";

export interface UrinaryCoreItem {
  slug: string;
  label: string;
  question: string;
  category: string;
}

export const URINARY_CORE_SYMPTOMS: UrinaryCoreItem[] = [
  {
    slug: "disuria",
    label: "Disuria",
    question: childQuestion("te arde o duele cuando haces pipí"),
    category: "Síntomas urológicos",
  },
  {
    slug: "poliuria",
    label: "Poliuria",
    question: childQuestion("vas al baño a hacer pipí muchas más veces de lo normal"),
    category: "Síntomas urológicos",
  },
  {
    slug: "nicturia",
    label: "Nicturia",
    question: childQuestion("te levantas varias veces en la noche a hacer pipí"),
    category: "Síntomas urológicos",
  },
  {
    slug: "hematuria",
    label: "Hematuria",
    question: childQuestion("tu pipí sale con sangre o color rojo"),
    category: "Síntomas urológicos",
  },
  {
    slug: "incontinencia",
    label: "Incontinencia urinaria",
    question: childQuestion("a veces se te escapa la pipí"),
    category: "Síntomas urológicos",
  },
  {
    slug: "leucorrea",
    label: "Leucorrea",
    question: childQuestion("has notado flujo blanco o líquido en tu ropa interior"),
    category: "Síntomas urológicos",
  },
];

export const URINARY_CORE_VERSION = "uc-1.0.0";
