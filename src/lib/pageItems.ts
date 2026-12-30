import { useEffect, useState } from 'react';
import { loadPdfDocument, renderPageToDataUrl } from './pdfjs';

export interface PageItem {
  /** Stable React key — not reused across a reorder, so drag state stays correct. */
  id: string;
  fileIndex: number;
  /** 0-indexed within its source file. */
  pageIndex: number;
  thumbnail: string;
  /** Extra rotation in degrees (0/90/180/270) applied on top of the page's own. */
  rotation: number;
}

interface PageItemsState {
  items: PageItem[];
  loading: boolean;
  error: string | null;
}

/** Loads every page of every file as a thumbnail, in upload order. Each tool
 * seeds its own editable copy of `items` from this on first load (see each
 * tool page's useEffect) — this hook only ever produces the initial set. */
export function usePdfPageItems(files: File[]): PageItemsState {
  const [state, setState] = useState<PageItemsState>({ items: [], loading: true, error: null });

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setState({ items: [], loading: true, error: null });
      try {
        const items: PageItem[] = [];
        for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
          const file = files[fileIndex]!;
          const buffer = await file.arrayBuffer();
          const doc = await loadPdfDocument(buffer);
          for (let pageIndex = 0; pageIndex < doc.numPages; pageIndex++) {
            const thumbnail = await renderPageToDataUrl(doc, pageIndex + 1, 0.3);
            items.push({
              id: `${fileIndex}-${pageIndex}-${crypto.randomUUID()}`,
              fileIndex,
              pageIndex,
              thumbnail,
              rotation: 0,
            });
          }
        }
        if (!cancelled) setState({ items, loading: false, error: null });
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Errore nella lettura del PDF';
          setState({ items: [], loading: false, error: message });
        }
      }
    }

    if (files.length > 0) void run();
    else setState({ items: [], loading: false, error: null });

    return () => {
      cancelled = true;
    };
    // files is compared by reference by design: callers pass a new array
    // whenever the user's selection actually changes.
  }, [files]);

  return state;
}
