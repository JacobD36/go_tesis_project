import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import DataForm from '@/pages/DataForm';
import Survey from '@/pages/Survey';
import Complete from '@/pages/Complete';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DataForm />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/complete" element={<Complete />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
