import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar'; 
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LiveResults from './pages/LiveResults';
import ElectionNews from './pages/ElectionNews';
import StateIdGuide from './pages/StateIdGuide'; 

function App() {
  return (
    <Router>
      <div className="app-container" style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', width: 'auto', overflow: 'hidden', display: 'block', justifyContent: 'center', alignItems: 'center' }}>

        <Navbar/> 

        <main style={{ padding: '2rem' }}>
          <Routes>
            <Route path="/" element={<ElectionNews />} />             
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/results" element={<LiveResults />} />
            <Route path="/state-guide" element={<StateIdGuide />} />
            <Route path="/news" element={<ElectionNews />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;