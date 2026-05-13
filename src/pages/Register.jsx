import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Webcam from 'react-webcam';
import { useNavigate } from 'react-router-dom';

function Register() {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Updated state to match the new Government and Voter models
  const [formData, setFormData] = useState({
    NIN: '',
    Surname: '',
    GivenNames: '',
    Sex: '',
    StateOfOrigin: '',
    DateOfBirth: '',
    RegisteredStateId: '',
    Password: '',
    FacialTemplateBase64: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const captureFace = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      // Remove the "data:image/jpeg;base64," prefix so C# can read it cleanly
      const base64Data = imageSrc.split(',')[1];
      setFormData({ ...formData, FacialTemplateBase64: base64Data });
    } else {
      setError("Failed to capture image. Please make sure your camera is turned on.");
    }
  };

  // --- STANDARD REGISTRATION ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.FacialTemplateBase64) {
      setError("Please capture your face before submitting.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('https://localhost:7138/api/voter/register', {
        ...formData,
        RegisteredStateId: parseInt(formData.RegisteredStateId)
      });
      setSuccess(response.data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data || "Registration failed. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  // --- TEMP BACKDOOR: SEED GOVERNMENT DB ---
  const handleSeedGovDB = async () => {
    setError('');
    setSuccess('');

    if (!formData.FacialTemplateBase64) {
      setError("Capture your face first so the government has a master copy!");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('https://localhost:7138/api/voter/seed-gov-db', {
        ...formData,
        RegisteredStateId: parseInt(formData.RegisteredStateId || 1) // Provide a dummy state ID to pass model validation
      });
      setSuccess("✅ Government Record Created! You can now test the real Registration button.");
    } catch (err) {
      setError(err.response?.data || "Failed to seed dummy government DB.");
    } finally {
      setLoading(false);
    }
  };

  return (
    // FULL PAGE WRAPPER: Centers the master card with a soft background
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f4f7f6', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* THE MASTER CARD: Holds both the image and the form */}
      <div style={{ display: 'flex', width: '1100px', maxWidth: '100%', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', overflow: 'hidden' }}>

        {/* ========================================== */}
        {/* LEFT COLUMN: 1/3 Width Image Panel         */}
        {/* ========================================== */}
        <div style={{ 
          flex: '1', 
          backgroundColor: '#008751', 
          // Replace this URL with your actual image link
          backgroundImage: 'url("https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&q=80&w=800")', 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          position: 'relative'
        }}>
          {/* Optional: A dark green overlay to make the image blend perfectly */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 135, 81, 0.4)' }}></div>
        </div>

        {/* ========================================== */}
        {/* RIGHT COLUMN: 2/3 Width Scrolling Form     */}
        {/* ========================================== */}
        <div style={{ flex: '2', padding: '40px 60px', maxHeight: '90vh', overflowY: 'auto' }}>
          
          <h2>Voter Registration</h2>
          
          {error && <div style={{ backgroundColor: '#ffe6e6', color: 'red', padding: '10px', marginBottom: '15px', borderRadius: '4px' }}>{error}</div>}
          {success && <div style={{ backgroundColor: '#e6ffe6', color: 'green', padding: '10px', marginBottom: '15px', borderRadius: '4px' }}>{success}</div>}

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <input type="text" name="NIN" placeholder="NIN (11 Digits)" maxLength="11" value={formData.NIN} onChange={handleChange} required style={{ padding: '8px' }} />
            <input type="text" name="Surname" placeholder="Surname" value={formData.Surname} onChange={handleChange} required style={{ padding: '8px' }} />
            <input type="text" name="GivenNames" placeholder="Given Names" value={formData.GivenNames} onChange={handleChange} required style={{ padding: '8px' }} />
            
            <select name="Sex" value={formData.Sex} onChange={handleChange} required style={{ padding: '8px' }}>
              <option value="">Select Sex</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>

            <input type="text" name="StateOfOrigin" placeholder="State of Origin (e.g., Ogun, Lagos)" value={formData.StateOfOrigin} onChange={handleChange} required style={{ padding: '8px' }} />
            
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Date of Birth:</label>
              <input type="date" name="DateOfBirth" value={formData.DateOfBirth} onChange={handleChange} required style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }} />
            </div>

            <input type="number" name="RegisteredStateId" placeholder="Voting State ID (e.g., 1 for Lagos)" value={formData.RegisteredStateId} onChange={handleChange} required style={{ padding: '8px' }} />
            <input type="password" name="Password" placeholder="Create a Password" value={formData.Password} onChange={handleChange} required style={{ padding: '8px' }} />

            {/* --- LIVE WEBCAM --- */}
            <div style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '5px' }}>
              <h4 style={{ marginTop: '0' }}>Biometric Capture</h4>

              <div style={{ backgroundColor: '#e8f4f8', color: '#0c5460', padding: '12px', borderRadius: '4px', marginBottom: '15px', fontSize: '14px', borderLeft: '4px solid #17a2b8', lineHeight: '1.4' }}>
                <strong>💡 Capture Instructions:</strong><br/>
                Please stay central, keep a straight face, and stay in a well-lit environment to ensure your accurate biometric data is captured.
              </div>

              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                width="100%"
                videoConstraints={{ facingMode: "user" }}
                onUserMediaError={(error) => console.error("CAMERA CRASH REASON:", error)}
                style={{ borderRadius: '5px', marginBottom: '10px' }}
              />
              <button type="button" onClick={captureFace} style={{ padding: '8px 15px', backgroundColor: '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>
                📸 Capture Face
              </button>

              {/* VISUAL PROOF PREVIEW */}
              {formData.FacialTemplateBase64 && (
                <div style={{ marginTop: '15px', padding: '10px', border: '1px solid #008751', borderRadius: '5px', backgroundColor: '#e6ffe6', textAlign: 'center' }}>
                  <p style={{ color: '#008751', fontWeight: 'bold', margin: '0 0 10px 0' }}>✅ Biometric Data Ready</p>
                  <img src={`data:image/jpeg;base64,${formData.FacialTemplateBase64}`} alt="Captured Face" style={{ width: '100px', borderRadius: '5px', border: '2px solid #008751' }} />
                </div>
              )}
            </div>

            {/* STANDARD REGISTER BUTTON */}
            <button type="submit" disabled={loading} style={{ padding: '12px', backgroundColor: '#008751', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', marginTop: '10px' }}>
              {loading ? 'Processing...' : 'Register to Vote'}
            </button>
          </form>

          <hr style={{ margin: '30px 0' }} />

          {/* TEMP GOVERNMENT SEED BUTTON */}
          <div style={{ backgroundColor: '#fff3cd', padding: '15px', borderRadius: '5px', border: '1px solid #ffeeba' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#856404' }}>🛠️ Admin Test Tools</h4>
            <p style={{ fontSize: '12px', color: '#856404', marginBottom: '10px' }}>
              Click this before clicking the register button to inject your details into the Government Database, otherwise the system will reject your NIN.
            </p>
            <button type="button" onClick={handleSeedGovDB} disabled={loading} style={{ padding: '10px', backgroundColor: '#ffc107', color: '#212529', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%', fontWeight: 'bold' }}>
              Inject Government Record
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Register;