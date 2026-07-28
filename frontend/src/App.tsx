import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';
import DestinationListPage from './pages/DestinationListPage';
import DestinationDetailPage from './pages/DestinationDetailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DestinationListPage />} />
          <Route path="destinations" element={<DestinationListPage />} />
          <Route path="destinations/:id" element={<DestinationDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
