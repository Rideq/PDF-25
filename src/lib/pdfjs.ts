/** pdf.js setup and the rendering helpers every tool needs for page thumbnails
 * and page-to-image export. One worker configuration point, so every caller
 * gets a consistent pdf.js setup instead of repeating it. */
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export async function loadPdfDocument(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  return pdfjsLib.getDocument({ data }).promise;
}

/** Renders a 1-indexed page to a PNG data URL, for thumbnails/previews. */
export async function renderPageToDataUrl(
  doc: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
): Promise<string> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D non disponibile in questo browser');
  await page.render({ canvasContext: context, viewport }).promise;
  return canvas.toDataURL('image/png');
}

/** Renders a 1-indexed page to an image Blob at an arbitrary quality/format —
 * used for PDF→JPG/PNG export and for the Compress tool's re-encode step. */
export async function renderPageToBlob(
  doc: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  mimeType: 'image/jpeg' | 'image/png',
  quality?: number,
): Promise<Blob> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D non disponibile in questo browser');
  await page.render({ canvasContext: context, viewport }).promise;
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Rendering immagine fallito'))),
      mimeType,
      quality,
    );
  });
}
