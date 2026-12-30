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
  Progress,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { FileDropzone } from '../../components/FileDropzone';
import { pdfToWord, type OcrLanguage, type PdfToWordProgress } from '../../lib/tools/pdfToWord';
import { saveBlob, withoutExtension } from '../../lib/download';

export function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState<OcrLanguage>('ita');
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState<PdfToWordProgress | null>(null);

  function handleDrop(dropped: File[]) {
    setFile(dropped[0] ?? null);
    setProgress(null);
  }

  async function handleConvert() {
    if (!file) return;
    setWorking(true);
    setProgress(null);
    try {
      const blob = await pdfToWord(file, language, setProgress);
      saveBlob(blob, `${withoutExtension(file.name)}.docx`);
    } finally {
      setWorking(false);
      setProgress(null);
    }
  }

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <div>
          <Title order={2}>PDF in Word</Title>
          <Text c="dimmed" size="sm">
            Estrae il testo del PDF in un documento Word (.docx) editabile.
          </Text>
        </div>

        <Alert icon={<IconInfoCircle size={18} />} color="blue" variant="light">
          Ricostruisce solo il testo, riga per riga — niente tabelle, colonne o formattazione
          complessa. Le pagine senza testo selezionabile (scansioni) passano automaticamente dal
          riconoscimento ottico (OCR), più lento.
        </Alert>

        <FileDropzone
          onDrop={handleDrop}
          accept={['application/pdf']}
          multiple={false}
          label="Trascina qui il PDF da convertire"
        />

        {file && (
          <>
            <Text size="sm">
              File: <strong>{file.name}</strong>
            </Text>

            <div>
              <Text size="sm" fw={500} mb={4}>
                Lingua per l'OCR
              </Text>
              <SegmentedControl
                value={language}
                onChange={(value) => setLanguage(value as OcrLanguage)}
                data={[
                  { label: 'Italiano', value: 'ita' },
                  { label: 'Inglese', value: 'eng' },
                ]}
              />
            </div>

            <Group>
              <Button color="red" loading={working} onClick={handleConvert}>
                Converti e scarica
              </Button>
            </Group>

            {progress && (
              <Stack gap={4}>
                <Progress value={(progress.page / progress.totalPages) * 100} />
                <Text size="xs" c="dimmed">
                  Pagina {progress.page} di {progress.totalPages}
                  {progress.ocr ? ' — riconoscimento ottico in corso (più lento)...' : ''}
                </Text>
              </Stack>
            )}
          </>
        )}
      </Stack>
    </Container>
  );
}
