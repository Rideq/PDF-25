import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Button, Loader, Alert, Group } from '@mantine/core';
import { FileDropzone } from '../../components/FileDropzone';
import { PageGrid } from '../../components/PageGrid';
import { usePdfPageItems, type PageItem } from '../../lib/pageItems';
import { buildPdfFromPageItems } from '../../lib/tools/organize';
import { saveBlob, withoutExtension } from '../../lib/download';

export function DeletePagesPage() {
  const [files, setFiles] = useState<File[]>([]);
  const { items: seedItems, loading, error } = usePdfPageItems(files);
  const [items, setItems] = useState<PageItem[]>([]);
  const [working, setWorking] = useState(false);

  useEffect(() => setItems(seedItems), [seedItems]);

  function handleDrop(dropped: File[]) {
    setFiles(dropped.slice(0, 1));
  }

  function handleRemove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleApply() {
    setWorking(true);
    try {
      const bytes = await buildPdfFromPageItems(files, items);
      const name = files[0] ? `${withoutExtension(files[0].name)}-modificato.pdf` : 'modificato.pdf';
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), name);
    } finally {
      setWorking(false);
    }
  }

  const removedCount = seedItems.length - items.length;

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Elimina pagine</Title>
          <Text c="dimmed" size="sm">
            Clicca la ✕ su ogni pagina che vuoi togliere, poi scarica il PDF risultante.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da modificare"
        />

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        {loading && <Loader />}

        {!loading && seedItems.length > 0 && (
          <>
            <PageGrid items={items} allowRemove onRemove={handleRemove} />
            <Group>
              <Button color="red" loading={working} onClick={handleApply} disabled={items.length === 0}>
                Scarica ({items.length} pagine, {removedCount} rimosse)
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
