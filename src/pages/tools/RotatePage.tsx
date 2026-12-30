import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Button, Loader, Alert, Group } from '@mantine/core';
import { FileDropzone } from '../../components/FileDropzone';
import { PageGrid } from '../../components/PageGrid';
import { usePdfPageItems, type PageItem } from '../../lib/pageItems';
import { buildPdfFromPageItems } from '../../lib/tools/organize';
import { saveBlob, withoutExtension } from '../../lib/download';

export function RotatePage() {
  const [files, setFiles] = useState<File[]>([]);
  const { items: seedItems, loading, error } = usePdfPageItems(files);
  const [items, setItems] = useState<PageItem[]>([]);
  const [working, setWorking] = useState(false);

  useEffect(() => setItems(seedItems), [seedItems]);

  function handleDrop(dropped: File[]) {
    setFiles(dropped.slice(0, 1));
  }

  function handleRotate(id: string, delta: 90 | -90) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, rotation: (item.rotation + delta + 360) % 360 } : item,
      ),
    );
  }

  function rotateAll(delta: 90 | -90) {
    setItems((prev) => prev.map((item) => ({ ...item, rotation: (item.rotation + delta + 360) % 360 })));
  }

  async function handleApply() {
    setWorking(true);
    try {
      const bytes = await buildPdfFromPageItems(files, items);
      const name = files[0] ? `${withoutExtension(files[0].name)}-ruotato.pdf` : 'ruotato.pdf';
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), name);
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Ruota pagine</Title>
          <Text c="dimmed" size="sm">
            Ruota singole pagine con le frecce sulla miniatura, o tutte insieme.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da ruotare"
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
              <Button variant="outline" color="red" onClick={() => rotateAll(-90)}>
                Ruota tutte a sinistra
              </Button>
              <Button variant="outline" color="red" onClick={() => rotateAll(90)}>
                Ruota tutte a destra
              </Button>
            </Group>
            <PageGrid items={items} allowRotate onRotate={handleRotate} />
            <Group>
              <Button color="red" loading={working} onClick={handleApply}>
                Applica e scarica
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
