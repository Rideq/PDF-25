import {
  IconFileStack,
  IconScissors,
  IconRotateClockwise2,
  IconTrash,
  IconPhoto,
  IconFileTypePdf,
  IconFileZip,
  IconFileTypeDocx,
} from '@tabler/icons-react';
import type { TablerIcon } from '@tabler/icons-react';

export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  icon: TablerIcon;
  category: 'Organizza' | 'Converti' | 'Ottimizza';
}

export const TOOLS: ToolMeta[] = [
  {
    slug: 'organizza',
    name: 'Organizza PDF',
    description:
      'Trascina uno o più PDF in un unico spazio di lavoro: riordina, ruota ed elimina pagine, poi scarica',
    icon: IconFileStack,
    category: 'Organizza',
  },
  {
    slug: 'dividi',
    name: 'Dividi PDF',
    description: 'Estrai le pagine che ti servono, o separa ogni pagina in un file',
    icon: IconScissors,
    category: 'Organizza',
  },
  {
    slug: 'ruota',
    name: 'Ruota pagine',
    description: 'Ruota una o più pagine di 90°, 180° o 270°',
    icon: IconRotateClockwise2,
    category: 'Organizza',
  },
  {
    slug: 'elimina-pagine',
    name: 'Elimina pagine',
    description: 'Rimuovi le pagine che non ti servono da un PDF',
    icon: IconTrash,
    category: 'Organizza',
  },
  {
    slug: 'pdf-in-immagini',
    name: 'PDF in immagini',
    description: 'Converti ogni pagina in un\'immagine JPG o PNG',
    icon: IconPhoto,
    category: 'Converti',
  },
  {
    slug: 'immagini-in-pdf',
    name: 'Immagini in PDF',
    description: 'Crea un PDF da una o più immagini',
    icon: IconFileTypePdf,
    category: 'Converti',
  },
  {
    slug: 'pdf-in-word',
    name: 'PDF in Word',
    description:
      'Estrae il testo in un documento Word editabile (con OCR per le pagine scansionate)',
    icon: IconFileTypeDocx,
    category: 'Converti',
  },
  {
    slug: 'comprimi',
    name: 'Comprimi PDF',
    description: 'Riduci il peso del file — utile per PDF scansionati o pieni di immagini',
    icon: IconFileZip,
    category: 'Ottimizza',
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
