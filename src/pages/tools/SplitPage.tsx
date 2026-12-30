import { useEffect, useState } from 'react';
import { Container, Title, Text, Stack, Button, Loader, Alert, Group } from '@mantine/core';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { PageGrid } from '../../components/PageGrid';
import { usePdfPageItems } from '../../lib/pageItems';
import { extractPages, splitIntoSingles } from '../../lib/tools/split';
import { saveBlob, withoutExtension } from '../../lib/download';

export function SplitPage() {
  const [files, setFiles] = useState<File[]>([]);
  const { items, loading, error } = usePdfPageItems(files);
  const [selected, setSelected] = useState<Set<string>>(new Set());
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

  function selectedPageIndexes(): number[] {
    return items.filter((i) => selected.has(i.id)).map((i) => i.pageIndex);
  }

  async function handleExtract() {
    if (!files[0]) return;
    setWorking(true);
    try {
      const bytes = await extractPages(files[0], selectedPageIndexes());
      const name = `${withoutExtension(files[0].name)}-estratto.pdf`;
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), name);
    } finally {
      setWorking(false);
    }
  }

  async function handleSplitAll() {
    if (!files[0]) return;
    setWorking(true);
    try {
      const singles = await splitIntoSingles(files[0], selectedPageIndexes());
      const zip = new JSZip();
      for (const { name, bytes } of singles) zip.file(name, bytes);
      const blob = await zip.generateAsync({ type: 'blob' });
      saveBlob(blob, `${withoutExtension(files[0].name)}-pagine.zip`);
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Dividi PDF</Title>
          <Text c="dimmed" size="sm">
            Seleziona le pagine, poi estraile in un unico PDF o dividile in file separati.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da dividere"
        />

        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        {loading && <Loader />}

        {!loading && items.length > 0 && (
          <>
            <PageGrid items={items} selectable selectedIds={selected} onToggleSelect={toggle} />
            <Group>
              <Button
                color="red"
                loading={working}
                onClick={handleExtract}
                disabled={selected.size === 0}
              >
                Estrai selezionate in un PDF ({selected.size})
              </Button>
              <Button
                variant="outline"
                color="red"
                loading={working}
                onClick={handleSplitAll}
                disabled={selected.size === 0}
              >
                Dividi in file singoli (.zip)
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
