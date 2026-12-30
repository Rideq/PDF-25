/** pdf-lib's `save()` returns a `Uint8Array<ArrayBufferLike>`, which the DOM
 * lib's `BlobPart` type doesn't accept directly — every tool's bytes go
 * through this one cast instead of repeating it at each call site. */
export function savePdfBytes(bytes: Uint8Array, filename: string): void {
  saveBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), filename);
}

/** Hands a Blob to the browser as a file download — no server round-trip,
 * since every tool's output already lives in memory as a Blob. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function withoutExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx === -1 ? filename : filename.slice(0, idx);
}
