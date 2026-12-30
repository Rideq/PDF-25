import { PDFDocument, degrees } from 'pdf-lib';
import type { PageItem } from '../pageItems';

/** Builds one output PDF from an ordered list of page items drawn from one or
 * more source files, applying each item's extra rotation on top of the
 * page's own. Shared by Merge, Rotate and Delete-pages: all three are "take
 * this page grid, maybe reordered/rotated/with some pages missing, and
 * rebuild a PDF from it" — the same operation with different starting state
 * and copy, not three different algorithms. */
export async function buildPdfFromPageItems(files: File[], items: PageItem[]): Promise<Uint8Array> {
  const srcDocs = await Promise.all(
    files.map(async (file) => PDFDocument.load(await file.arrayBuffer())),
  );

  const outDoc = await PDFDocument.create();
  for (const item of items) {
    const srcDoc = srcDocs[item.fileIndex]!;
    const [copiedPage] = await outDoc.copyPages(srcDoc, [item.pageIndex]);
    if (!copiedPage) continue;
    if (item.rotation !== 0) {
      const current = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees(current + item.rotation));
    }
    outDoc.addPage(copiedPage);
  }

  return outDoc.save();
}
