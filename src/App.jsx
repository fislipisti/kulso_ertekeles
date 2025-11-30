import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import EvaluationForm from './pages/EvaluationForm';
import Documents from './pages/Documents';
import Evaluation from './pages/Evaluation';
import Reports from './pages/Reports';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/evaluation" element={<EvaluationForm />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/ai-evaluation" element={<Evaluation />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <div className="container">
            <p>© 2025 Külső Értékelési Rendszer - Minden jog fenntartva</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
