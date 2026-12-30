import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { OrganizePage } from './pages/tools/OrganizePage';
import { SplitPage } from './pages/tools/SplitPage';
import { RotatePage } from './pages/tools/RotatePage';
import { DeletePagesPage } from './pages/tools/DeletePagesPage';
import { PdfToImagesPage } from './pages/tools/PdfToImagesPage';
import { ImagesToPdfPage } from './pages/tools/ImagesToPdfPage';
import { PdfToWordPage } from './pages/tools/PdfToWordPage';
import { CompressPage } from './pages/tools/CompressPage';

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/organizza" element={<OrganizePage />} />
          <Route path="/dividi" element={<SplitPage />} />
          <Route path="/ruota" element={<RotatePage />} />
          <Route path="/elimina-pagine" element={<DeletePagesPage />} />
          <Route path="/pdf-in-immagini" element={<PdfToImagesPage />} />
          <Route path="/immagini-in-pdf" element={<ImagesToPdfPage />} />
          <Route path="/pdf-in-word" element={<PdfToWordPage />} />
          <Route path="/comprimi" element={<CompressPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
