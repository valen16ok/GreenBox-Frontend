import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar'; // <-- IMPORT THE NAVBAR
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LiveResults from './pages/LiveResults';
import ElectionNews from './pages/ElectionNews';

function App() {
  return (
    <Router>
      <div className="app-container" style={{ backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
        
        {/* The Navbar sits perfectly inside the Router, but outside the Routes */}
        <Navbar /> 

        <main style={{ padding: '2rem' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/register" replace />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/results" element={<LiveResults />} />
            <Route path="/news" element={<ElectionNews />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;