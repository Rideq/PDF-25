import { PDFDocument } from 'pdf-lib';

/** One PDF containing only the given 0-indexed pages, in that order. */
export async function extractPages(file: File, pageIndexes: number[]): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(await file.arrayBuffer());
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, pageIndexes);
  for (const page of copied) outDoc.addPage(page);
  return outDoc.save();
}

/** One single-page PDF per given page — the "split into separate files" mode. */
export async function splitIntoSingles(
  file: File,
  pageIndexes: number[],
): Promise<{ name: string; bytes: Uint8Array }[]> {
  const srcDoc = await PDFDocument.load(await file.arrayBuffer());
  const results: { name: string; bytes: Uint8Array }[] = [];
  for (const pageIndex of pageIndexes) {
    const outDoc = await PDFDocument.create();
    const [copiedPage] = await outDoc.copyPages(srcDoc, [pageIndex]);
    outDoc.addPage(copiedPage);
    results.push({ name: `pagina-${pageIndex + 1}.pdf`, bytes: await outDoc.save() });
  }
  return results;
}
