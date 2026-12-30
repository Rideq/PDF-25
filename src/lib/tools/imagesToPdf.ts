import { PDFDocument, type PDFImage } from 'pdf-lib';

/** pdf-lib only embeds JPEG and PNG directly; anything else (webp, gif, bmp...)
 * is re-encoded to PNG via canvas first, so the tool accepts "an image file",
 * not just the two formats pdf-lib happens to support. */
async function toPngBytes(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D non disponibile in questo browser');
  context.drawImage(bitmap, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error(`Conversione immagine fallita per ${file.name}`);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function imagesToPdf(files: File[]): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();

  for (const file of files) {
    const isJpeg = file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name);
    const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);

    let image: PDFImage;
    if (isJpeg) {
      image = await outDoc.embedJpg(new Uint8Array(await file.arrayBuffer()));
    } else if (isPng) {
      image = await outDoc.embedPng(new Uint8Array(await file.arrayBuffer()));
    } else {
      image = await outDoc.embedPng(await toPngBytes(file));
    }

    const page = outDoc.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }

  return outDoc.save();
}
