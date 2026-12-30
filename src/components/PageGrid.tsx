import { useState } from 'react';
import { ActionIcon, Badge, Checkbox, Paper, SimpleGrid, Text } from '@mantine/core';
import { IconRotate, IconRotateClockwise, IconX } from '@tabler/icons-react';
import type { PageItem } from '../lib/pageItems';

interface PageGridProps {
  items: PageItem[];
  /** Native HTML5 drag-and-drop reorder — no extra dependency for something
   * this simple (a flat list of cards), unlike nested/sortable-tree UIs. */
  allowReorder?: boolean;
  onReorder?: (items: PageItem[]) => void;
  allowRotate?: boolean;
  onRotate?: (id: string, delta: 90 | -90) => void;
  allowRemove?: boolean;
  onRemove?: (id: string) => void;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  /** Multi-file tools (Merge) label each card with its source file; single-file
   * tools (Split/Rotate/Delete) don't need to. */
  fileLabels?: string[];
}

export function PageGrid({
  items,
  allowReorder,
  onReorder,
  allowRotate,
  onRotate,
  allowRemove,
  onRemove,
  selectable,
  selectedIds,
  onToggleSelect,
  fileLabels,
}: PageGridProps) {
  const [dragId, setDragId] = useState<string | null>(null);

  function handleDrop(targetId: string) {
    if (!allowReorder || !onReorder || dragId === null || dragId === targetId) return;
    const fromIndex = items.findIndex((i) => i.id === dragId);
    const toIndex = items.findIndex((i) => i.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved!);
    onReorder(next);
    setDragId(null);
  }

  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }}>
      {items.map((item, index) => (
        <Paper
          key={item.id}
          withBorder
          p="xs"
          draggable={allowReorder}
          onDragStart={() => setDragId(item.id)}
          onDragOver={(e) => allowReorder && e.preventDefault()}
          onDrop={() => handleDrop(item.id)}
          style={{
            position: 'relative',
            cursor: allowReorder ? 'grab' : undefined,
            opacity: dragId === item.id ? 0.4 : 1,
          }}
        >
          {selectable && (
            <Checkbox
              checked={selectedIds?.has(item.id) ?? false}
              onChange={() => onToggleSelect?.(item.id)}
              style={{ position: 'absolute', top: 6, left: 6, zIndex: 1 }}
            />
          )}
          {allowRemove && (
            <ActionIcon
              size="sm"
              color="red"
              variant="filled"
              style={{ position: 'absolute', top: 6, right: 6, zIndex: 1 }}
              onClick={() => onRemove?.(item.id)}
              aria-label="Rimuovi pagina"
            >
              <IconX size={14} />
            </ActionIcon>
          )}
          <img
            src={item.thumbnail}
            alt={`Pagina ${index + 1}`}
            style={{
              width: '100%',
              display: 'block',
              transform: `rotate(${item.rotation}deg)`,
              transition: 'transform 150ms ease',
            }}
          />
          <Text size="xs" ta="center" mt={4}>
            {fileLabels ? `${fileLabels[item.fileIndex]} — p.${item.pageIndex + 1}` : index + 1}
          </Text>
          {allowRotate && (
            <Badge.Group style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
              <ActionIcon
                size="sm"
                variant="light"
                onClick={() => onRotate?.(item.id, -90)}
                aria-label="Ruota a sinistra"
              >
                <IconRotate size={14} />
              </ActionIcon>
              <ActionIcon
                size="sm"
                variant="light"
                onClick={() => onRotate?.(item.id, 90)}
                aria-label="Ruota a destra"
              >
                <IconRotateClockwise size={14} />
              </ActionIcon>
            </Badge.Group>
          )}
        </Paper>
      ))}
    </SimpleGrid>
  );
}
