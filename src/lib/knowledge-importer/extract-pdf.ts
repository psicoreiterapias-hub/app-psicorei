import { createRequire } from "module";

const require = createRequire(import.meta.url);

interface PdfParseResult {
  text: string;
  numpages: number;
}
type PdfParseFn = (data: Buffer) => Promise<PdfParseResult>;

export async function extractTextFromPdf(buffer: Buffer): Promise<{
  text: string;
  pageCount: number;
}> {
  // Load at runtime — pdf-parse v1 breaks when bundled by webpack
  const pdfParse = require("pdf-parse") as PdfParseFn;
  const result = await pdfParse(buffer);

  return {
    text: result.text ?? "",
    pageCount: result.numpages ?? 0,
  };
}
