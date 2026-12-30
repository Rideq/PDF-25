import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import App from './App';
import { pdf25Theme } from './theme';

import '@mantine/core/styles.css';
import '@mantine/dropzone/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={pdf25Theme}>
      <App />
    </MantineProvider>
  </StrictMode>,
);
