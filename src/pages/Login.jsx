import React, { useState, useRef } from 'react';
import axios from 'axios';
import Webcam from 'react-webcam';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    NIN: '',
    Password: '',
    FacialTemplateBase64: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const captureFace = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      const base64Data = imageSrc.split(',')[1];
      setFormData({ ...formData, FacialTemplateBase64: base64Data });
      setError(''); 
    } else {
      setError("Failed to capture image. Please ensure your camera is active.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.FacialTemplateBase64) {
      setError("Biometric verification required. Please capture your face to log in.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('https://localhost:7138/api/voter/login', formData);
      localStorage.setItem('voterToken', response.data.token);
      navigate('/dashboard'); 
    } catch (err) {
      setError(err.response?.data || "Login failed. Please check your credentials.");
      setFormData({ ...formData, FacialTemplateBase64: '' }); 
    } finally {
      setLoading(false);
    }
  };

  return (
    // FULL PAGE WRAPPER: Centers the master card and gives a soft background
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f4f7f6', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* THE MASTER CARD: Holds both the image and the form */}
      <div style={{ display: 'flex', width: '1000px', maxWidth: '100%', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', overflow: 'hidden' }}>

        {/* ========================================== */}
        {/* LEFT COLUMN: 1/3 Width Image Panel         */}
        {/* ========================================== */}
        <div style={{ 
          flex: '1', 
          backgroundColor: '#008751', 
          // Replace this URL with your actual image link or local asset path
          backgroundImage: 'url("https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&q=80&w=800")', 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          position: 'relative'
        }}>
          {/* Optional: A dark green overlay to make it look branded */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 135, 81, 0.3)' }}></div>
        </div>

        {/* ========================================== */}
        {/* RIGHT COLUMN: 2/3 Width Form Panel         */}
        {/* ========================================== */}
        <div style={{ flex: '2', padding: '50px 60px' }}>
          <h2 style={{ textAlign: 'center', color: '#333', fontSize: '28px', marginBottom: '5px' }}>Secure Voter Login</h2>
          <p style={{ textAlign: 'center', fontSize: '15px', color: '#666', marginBottom: '30px' }}>
            Biometric verification is required to access the voting booth.
          </p>

          {error && <div style={{ backgroundColor: '#ffe6e6', color: 'red', padding: '12px', marginBottom: '20px', borderRadius: '6px', textAlign: 'center', fontWeight: 'bold' }}>{error}</div>}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <input 
              type="text" 
              name="NIN" 
              placeholder="Enter your 11-digit NIN" 
              maxLength="11" 
              value={formData.NIN} 
              onChange={handleChange} 
              required 
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '16px' }} 
            />
            
            <input 
              type="password" 
              name="Password" 
              placeholder="Password" 
              value={formData.Password} 
              onChange={handleChange} 
              required 
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '16px' }} 
            />

            {/* --- LIVE WEBCAM --- */}
            <div style={{ border: '1px solid #eee', padding: '20px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
              
              <div style={{ backgroundColor: '#e8f4f8', color: '#0c5460', padding: '12px', borderRadius: '6px', marginBottom: '15px', fontSize: '13px', borderLeft: '4px solid #17a2b8', lineHeight: '1.4' }}>
                <strong>💡 Verification Instructions:</strong><br/>
                Please stay central, keep a straight face, and stay in a well-lit environment to ensure your accurate biometric data is captured.
              </div>

              <div style={{ borderRadius: '8px', overflow: 'hidden', marginBottom: '15px', border: '1px solid #ddd' }}>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  width="100%"
                  videoConstraints={{ facingMode: "user" }}
                  style={{ display: 'block' }}
                />
              </div>
              
              <button 
                type="button" 
                onClick={captureFace} 
                style={{ padding: '12px', backgroundColor: '#333', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', width: '100%', fontWeight: 'bold', fontSize: '15px', transition: 'background-color 0.3s' }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#555'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#333'}
              >
                📸 Scan Face for Verification
              </button>

              {/* VISUAL PROOF PREVIEW */}
              {formData.FacialTemplateBase64 && (
                <div style={{ marginTop: '15px', textAlign: 'center', backgroundColor: '#e6ffe6', padding: '10px', borderRadius: '6px', border: '1px solid #008751' }}>
                  <span style={{ color: '#008751', fontSize: '14px', fontWeight: 'bold' }}>✅ Biometric Scan Ready</span>
                </div>
              )}
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              style={{ padding: '14px', backgroundColor: '#008751', color: 'white', border: 'none', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '18px', fontWeight: 'bold', marginTop: '10px', transition: 'background-color 0.3s' }}
              onMouseOver={(e) => { if (!loading) e.target.style.backgroundColor = '#006b3f' }}
              onMouseOut={(e) => { if (!loading) e.target.style.backgroundColor = '#008751' }}
            >
              {loading ? 'Verifying Identity...' : 'Login & Vote'}
            </button>

          </form>

          <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '15px', color: '#666' }}>
            <p>Not registered yet? <Link to="/register" style={{ color: '#008751', fontWeight: 'bold', textDecoration: 'none' }}>Register Here</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;