import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Button,
  Group,
  Paper,
  SimpleGrid,
  ActionIcon,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { FileDropzone } from '../../components/FileDropzone';
import { imagesToPdf } from '../../lib/tools/imagesToPdf';
import { saveBlob } from '../../lib/download';

export function ImagesToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [working, setWorking] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // One object URL per file, revoked when the file list changes or the page
  // unmounts — these are only for the on-screen preview, never uploaded anywhere.
  const previewUrls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => {
    return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
  }, [previewUrls]);

  function handleDrop(dropped: File[]) {
    setFiles((prev) => [...prev, ...dropped]);
  }

  function handleRemove(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleDropReorder(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved!);
      return next;
    });
    setDragIndex(null);
  }

  async function handleCreate() {
    setWorking(true);
    try {
      const bytes = await imagesToPdf(files);
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), 'immagini.pdf');
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Immagini in PDF</Title>
          <Text c="dimmed" size="sm">
            Trascina una o più immagini, riordinale se serve, poi crea il PDF.
          </Text>
        </div>

        <FileDropzone
          onDrop={handleDrop}
          accept={['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif']}
          label="Trascina qui le immagini"
        />

        {files.length > 0 && (
          <>
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }}>
              {files.map((file, index) => (
                <Paper
                  key={`${file.name}-${index}`}
                  withBorder
                  p="xs"
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropReorder(index)}
                  style={{
                    position: 'relative',
                    cursor: 'grab',
                    opacity: dragIndex === index ? 0.4 : 1,
                  }}
                >
                  <ActionIcon
                    size="sm"
                    color="red"
                    variant="filled"
                    style={{ position: 'absolute', top: 6, right: 6, zIndex: 1 }}
                    onClick={() => handleRemove(index)}
                    aria-label="Rimuovi immagine"
                  >
                    <IconX size={14} />
                  </ActionIcon>
                  <img
                    src={previewUrls[index]}
                    alt={file.name}
                    style={{ width: '100%', display: 'block', objectFit: 'contain' }}
                  />
                  <Text size="xs" ta="center" mt={4} truncate>
                    {file.name}
                  </Text>
                </Paper>
              ))}
            </SimpleGrid>
            <Group>
              <Button color="red" loading={working} onClick={handleCreate}>
                Crea PDF e scarica ({files.length} immagini)
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
