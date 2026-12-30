import { loadPdfDocument, renderPageToBlob } from '../pdfjs';

export interface PdfToImagesOptions {
  format: 'image/jpeg' | 'image/png';
  /** pdf.js viewport scale — 1.0 ≈ 72 DPI, 2.0 ≈ 144 DPI. */
  scale: number;
  /** JPEG quality 0–1; ignored for PNG. */
  quality?: number;
}

export async function pdfToImages(
  file: File,
  pageIndexes: number[],
  options: PdfToImagesOptions,
): Promise<{ name: string; blob: Blob }[]> {
  const doc = await loadPdfDocument(await file.arrayBuffer());
  const extension = options.format === 'image/jpeg' ? 'jpg' : 'png';
  const results: { name: string; blob: Blob }[] = [];
  for (const pageIndex of pageIndexes) {
    const blob = await renderPageToBlob(
      doc,
      pageIndex + 1,
      options.scale,
      options.format,
      options.quality,
    );
    results.push({ name: `pagina-${pageIndex + 1}.${extension}`, blob });
  }
  return results;
}
