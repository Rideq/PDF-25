import { Dropzone, type FileRejection } from '@mantine/dropzone';
import { Group, Text } from '@mantine/core';
import { IconUpload, IconFile } from '@tabler/icons-react';

interface FileDropzoneProps {
  onDrop: (files: File[]) => void;
  accept?: string[];
  multiple?: boolean;
  label: string;
}

export function FileDropzone({ onDrop, accept, multiple = true, label }: FileDropzoneProps) {
  function handleReject(fileRejections: FileRejection[]) {
    console.warn('File rifiutati', fileRejections);
  }

  return (
    <Dropzone onDrop={onDrop} onReject={handleReject} accept={accept} multiple={multiple} p="xl">
      <Group justify="center" gap="md" mih={120} style={{ pointerEvents: 'none' }}>
        <Dropzone.Accept>
          <IconUpload size={40} stroke={1.5} />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <IconFile size={40} stroke={1.5} />
        </Dropzone.Reject>
        <Dropzone.Idle>
          <IconFile size={40} stroke={1.5} />
        </Dropzone.Idle>
        <div>
          <Text size="lg">{label}</Text>
          <Text size="sm" c="dimmed">
            Trascina qui il file, o clicca per selezionarlo — resta nel tuo browser
          </Text>
        </div>
      </Group>
    </Dropzone>
  );
}
