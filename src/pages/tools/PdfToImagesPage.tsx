import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Button,
  Loader,
  Alert,
  Group,
  SegmentedControl,
} from '@mantine/core';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { PageGrid } from '../../components/PageGrid';
import { usePdfPageItems } from '../../lib/pageItems';
import { pdfToImages, type PdfToImagesOptions } from '../../lib/tools/pdfToImages';
import { saveBlob, withoutExtension } from '../../lib/download';

const QUALITY_PRESETS: Record<string, number> = { bassa: 1, media: 2, alta: 3 };

export function PdfToImagesPage() {
  const [files, setFiles] = useState<File[]>([]);
  const { items, loading, error } = usePdfPageItems(files);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [format, setFormat] = useState<'jpg' | 'png'>('jpg');
  const [quality, setQuality] = useState('media');
  const [working, setWorking] = useState(false);

  useEffect(() => setSelected(new Set(items.map((i) => i.id))), [items]);

  function handleDrop(dropped: File[]) {
    setFiles(dropped.slice(0, 1));
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleExport() {
    if (!files[0]) return;
    setWorking(true);
    try {
      const pageIndexes = items.filter((i) => selected.has(i.id)).map((i) => i.pageIndex);
      const options: PdfToImagesOptions = {
        format: format === 'jpg' ? 'image/jpeg' : 'image/png',
        scale: QUALITY_PRESETS[quality] ?? 2,
        quality: 0.9,
      };
      const images = await pdfToImages(files[0], pageIndexes, options);

      if (images.length === 1) {
        saveBlob(images[0]!.blob, images[0]!.name);
      } else {
        const zip = new JSZip();
        for (const { name, blob } of images) zip.file(name, blob);
        const blob = await zip.generateAsync({ type: 'blob' });
        saveBlob(blob, `${withoutExtension(files[0].name)}-immagini.zip`);
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>PDF in immagini</Title>
          <Text c="dimmed" size="sm">
            Seleziona le pagine da convertire e scegli formato e qualità.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da convertire"
        />

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        {loading && <Loader />}

        {!loading && items.length > 0 && (
          <>
            <Group>
              <SegmentedControl
                value={format}
                onChange={(v) => setFormat(v as 'jpg' | 'png')}
                data={[
                  { label: 'JPG', value: 'jpg' },
                  { label: 'PNG', value: 'png' },
                ]}
              />
              <SegmentedControl
                value={quality}
                onChange={setQuality}
                data={[
                  { label: 'Bassa', value: 'bassa' },
                  { label: 'Media', value: 'media' },
                  { label: 'Alta', value: 'alta' },
                ]}
              />
            </Group>
            <PageGrid items={items} selectable selectedIds={selected} onToggleSelect={toggle} />
            <Group>
              <Button
                color="red"
                loading={working}
                onClick={handleExport}
                disabled={selected.size === 0}
              >
                Converti e scarica ({selected.size})
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
