import { PDFParse } from "pdf-parse";

export async function extractTextFromPdf(buffer: Buffer): Promise<{
  text: string;
  pageCount: number;
}> {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return {
      text: result.text ?? "",
      pageCount: result.pages?.length ?? 0,
    };
  } finally {
    await parser.destroy();
  }
}
