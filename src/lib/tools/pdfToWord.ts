import { Document, Packer, Paragraph, TextRun } from 'docx';
import { createWorker, type Worker } from 'tesseract.js';
import { loadPdfDocument, renderPageToBlob } from '../pdfjs';

/** pdf.js's own TextItem/TextMarkedContent types aren't exported from the
 * package's public entry point — this is the minimal shape this module
 * actually reads off each text-content item. */
interface PdfTextItem {
  str?: string;
  hasEOL?: boolean;
}

export type OcrLanguage = 'ita' | 'eng';

export interface PdfToWordProgress {
  page: number;
  totalPages: number;
  /** Whether this page had too little embedded text and is being OCR'd —
   * that step is much slower, worth surfacing to the user. */
  ocr: boolean;
}

/** Below this many characters of embedded text, a page is treated as a scan
 * (no real text layer) and goes through OCR instead. */
const MIN_TEXT_LENGTH_BEFORE_OCR = 20;

/** Plain-text PDF → editable .docx. Each source line becomes one paragraph —
 * no attempt at reconstructing columns, tables or styling, only reading
 * order. Pages with little or no embedded text (scans) are OCR'd instead of
 * left blank. */
export async function pdfToWord(
  file: File,
  ocrLanguage: OcrLanguage,
  onProgress?: (progress: PdfToWordProgress) => void,
): Promise<Blob> {
  const doc = await loadPdfDocument(await file.arrayBuffer());
  const paragraphs: Paragraph[] = [];
  let worker: Worker | null = null;

  try {
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
      const page = await doc.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const lines = linesFromTextContent(textContent.items);
      const needsOcr = lines.join('').trim().length < MIN_TEXT_LENGTH_BEFORE_OCR;

      onProgress?.({ page: pageNumber, totalPages: doc.numPages, ocr: needsOcr });

      let pageLines = lines;
      if (needsOcr) {
        worker ??= await createWorker(ocrLanguage);
        pageLines = await ocrPage(doc, pageNumber, worker);
      }

      pageLines.forEach((line, index) => {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun(line)],
            pageBreakBefore: pageNumber > 1 && index === 0,
          }),
        );
      });
    }
  } finally {
    if (worker) await worker.terminate();
  }

  const wordDoc = new Document({ sections: [{ children: paragraphs }] });
  return Packer.toBlob(wordDoc);
}

async function ocrPage(
  doc: Awaited<ReturnType<typeof loadPdfDocument>>,
  pageNumber: number,
  worker: Worker,
): Promise<string[]> {
  const imageBlob = await renderPageToBlob(doc, pageNumber, 2.5, 'image/png');
  const {
    data: { text },
  } = await worker.recognize(imageBlob);
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** Groups pdf.js text items into lines using each item's own `hasEOL` flag
 * (set by pdf.js from the content stream), rather than guessing from
 * position — more reliable than y-coordinate clustering. */
function linesFromTextContent(items: unknown[]): string[] {
  const lines: string[] = [];
  let current = '';
  for (const raw of items) {
    const item = raw as PdfTextItem;
    if (typeof item.str !== 'string') continue;
    current += item.str;
    if (item.hasEOL) {
      lines.push(current);
      current = '';
    }
  }
  if (current.trim().length > 0) lines.push(current);
  return lines;
}
