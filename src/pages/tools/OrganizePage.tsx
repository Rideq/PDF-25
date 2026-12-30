import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Button, Loader, Alert, Group } from '@mantine/core';
import { FileDropzone } from '../../components/FileDropzone';
import { PageGrid } from '../../components/PageGrid';
import { usePdfPageItems, type PageItem } from '../../lib/pageItems';
import { buildPdfFromPageItems } from '../../lib/tools/organize';
import { saveBlob } from '../../lib/download';

/** PDF24's "Organizza": drag in one or more PDFs, every page from every file
 * lands in one workspace you can reorder, rotate and delete pages from, then
 * export as a single PDF — merge, rotate and delete-pages combined into one
 * tool, rather than three separate ones. */
export function OrganizePage() {
  const [files, setFiles] = useState<File[]>([]);
  const { items: seedItems, loading, error } = usePdfPageItems(files);
  const [items, setItems] = useState<PageItem[]>([]);
  const [working, setWorking] = useState(false);

  // Re-seeds the editable order whenever the file set changes. Adding more
  // files after manually reordering restarts the order — an acceptable MVP
  // limit, not something worth a more complex merge-in-place for now.
  useEffect(() => setItems(seedItems), [seedItems]);

  function handleDrop(dropped: File[]) {
    setFiles((prev) => [...prev, ...dropped]);
  }

  function handleRemove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function handleRotate(id: string, delta: 90 | -90) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, rotation: (item.rotation + delta + 360) % 360 } : item,
      ),
    );
  }

  async function handleExport() {
    setWorking(true);
    try {
      const bytes = await buildPdfFromPageItems(files, items);
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), 'organizzato.pdf');
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Organizza PDF</Title>
          <Text c="dimmed" size="sm">
            Trascina uno o più PDF: tutte le pagine finiscono in un unico spazio di lavoro, dove
            puoi riordinarle trascinandole, ruotarle o eliminarle prima di scaricare il risultato.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          label="Trascina qui uno o più PDF"
        />

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        {loading && <Loader />}

        {!loading && items.length > 0 && (
          <>
            <PageGrid
              items={items}
              allowReorder
              onReorder={setItems}
              allowRotate
              onRotate={handleRotate}
              allowRemove
              onRemove={handleRemove}
              fileLabels={files.map((f) => f.name)}
            />
            <Group>
              <Button color="red" loading={working} onClick={handleExport}>
                Scarica PDF organizzato ({items.length} pagine)
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
