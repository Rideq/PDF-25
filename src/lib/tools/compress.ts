import { PDFDocument } from 'pdf-lib';
import { loadPdfDocument, renderPageToBlob } from '../pdfjs';

export interface CompressLevel {
  key: 'light' | 'medium' | 'strong';
  label: string;
  description: string;
  scale: number;
  quality: number;
}

/** Presets instead of raw DPI/JPEG-quality numbers — not a technical choice
 * most people want to make by hand. */
export const COMPRESS_LEVELS: CompressLevel[] = [
  {
    key: 'light',
    label: 'Leggera',
    description: 'Qualità alta, riduzione moderata',
    scale: 2.0,
    quality: 0.8,
  },
  {
    key: 'medium',
    label: 'Media',
    description: 'Buon compromesso qualità/peso',
    scale: 1.3,
    quality: 0.65,
  },
  {
    key: 'strong',
    label: 'Forte',
    description: 'File più leggero possibile, qualità visibilmente ridotta',
    scale: 0.9,
    quality: 0.5,
  },
];

/**
 * Re-renders every page as a JPEG at the chosen resolution/quality and
 * rebuilds the PDF from those images. This is the one real trade-off of
 * doing PDF compression entirely in the browser: real compressors keep
 * vector text and only recompress embedded images; here every page becomes
 * a flattened picture, so the result is no longer selectable/searchable
 * text. It genuinely shrinks scanned or image-heavy PDFs, same as most
 * online "compress PDF" tools default to for that case — the UI must say
 * this plainly, not just the code comment.
 */
export async function compressPdf(file: File, level: CompressLevel): Promise<Uint8Array> {
  const doc = await loadPdfDocument(await file.arrayBuffer());
  const outDoc = await PDFDocument.create();

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
    const blob = await renderPageToBlob(doc, pageNumber, level.scale, 'image/jpeg', level.quality);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const image = await outDoc.embedJpg(bytes);
    const page = outDoc.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }

  return outDoc.save();
}
