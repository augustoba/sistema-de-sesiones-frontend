// App.tsx - Agrega la nueva ruta
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { PatientList } from './components/PatientList';
import { PatientForm } from './components/PatientForm';
import { PatientDetail } from './components/PatientDetail';
import { PatientSessions } from './components/PatientSessions';
import { Layout } from './components/Layout';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<PatientList />} />
          <Route path="/pacientes/nuevo" element={<PatientForm />} />
          <Route path="/pacientes/:id" element={<PatientDetail />} />
          <Route path="/pacientes/:id/sesiones" element={<PatientSessions />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;