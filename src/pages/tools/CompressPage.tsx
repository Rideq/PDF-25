import { useState } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Button,
  Group,
  SegmentedControl,
  Alert,
  Card,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { FileDropzone } from '../../components/FileDropzone';
import { COMPRESS_LEVELS, compressPdf } from '../../lib/tools/compress';
import { saveBlob, withoutExtension } from '../../lib/download';

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [levelKey, setLevelKey] = useState(COMPRESS_LEVELS[1]!.key as string);
  const [working, setWorking] = useState(false);
  const [resultSize, setResultSize] = useState<number | null>(null);

  function handleDrop(dropped: File[]) {
    setFile(dropped[0] ?? null);
    setResultSize(null);
  }

  async function handleCompress() {
    if (!file) return;
    const level = COMPRESS_LEVELS.find((l) => l.key === levelKey) ?? COMPRESS_LEVELS[1]!;
    setWorking(true);
    try {
      const bytes = await compressPdf(file, level);
      setResultSize(bytes.length);
      const name = `${withoutExtension(file.name)}-compresso.pdf`;
      saveBlob(new Blob([bytes], { type: 'application/pdf' }), name);
    } finally {
      setWorking(false);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>Comprimi PDF</Title>
          <Text c="dimmed" size="sm">
            Riduce il peso del file — ideale per PDF scansionati o pieni di immagini.
          </Text>
        </div>

        <Alert icon={<IconInfoCircle size={18} />} color="blue" variant="light">
          Ogni pagina viene ridisegnata come immagine alla qualità scelta: il file risultante è
          più leggero, ma il testo non resta selezionabile o ricercabile. Per un PDF già
          prevalentemente testuale, il guadagno di spazio potrebbe essere minimo o nullo.
        </Alert>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da comprimere"
        />

        {file && (
          <>
            <Card withBorder padding="md">
              <Text size="sm">
                File originale: <strong>{file.name}</strong> — {formatSize(file.size)}
              </Text>
              {resultSize !== null && (
                <Text size="sm" c="teal">
                  Risultato: {formatSize(resultSize)} (
                  {Math.round((1 - resultSize / file.size) * 100)}% in meno)
                </Text>
              )}
            </Card>

            <SegmentedControl
              value={levelKey}
              onChange={setLevelKey}
              data={COMPRESS_LEVELS.map((l) => ({ label: l.label, value: l.key }))}
            />
            <Text size="xs" c="dimmed">
              {COMPRESS_LEVELS.find((l) => l.key === levelKey)?.description}
            </Text>

            <Group>
              <Button color="red" loading={working} onClick={handleCompress}>
                Comprimi e scarica
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Container>
  );
}
