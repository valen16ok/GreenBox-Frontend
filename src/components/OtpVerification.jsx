import React, { useState, useEffect } from 'react';

const OtpVerification = ({ emailOrPhone, onVerify, onResend, onCancel }) => {
  // 300 seconds = 5 minutes
  const [timeLeft, setTimeLeft] = useState(300);
  const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6-digit OTP
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // The Countdown Timer Logic
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    // Cleanup the interval on unmount
    return () => clearInterval(timerId);
  }, [timeLeft]);

  // Format time as MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;

  // Handle Input Changes for the 6 boxes
  const handleChange = (element, index) => {
    if (isNaN(element.value)) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Auto-focus to the next input box
    if (element.nextSibling && element.value) {
      element.nextSibling.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join('');
    
    if (enteredOtp.length !== 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // Pass the OTP back to the parent component (Register.jsx) to send to the backend
      await onVerify(enteredOtp);
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']); // Clear inputs on failure
    } finally {
      setLoading(false);
    }
  };

  const isExpired = timeLeft === 0;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, fontFamily: 'sans-serif'
    }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', maxWidth: '400px', width: '90%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        
        <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔐</div>
        <h2 style={{ margin: '0 0 10px 0', color: '#333' }}>Verify Your Identity</h2>
        <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px', lineHeight: '1.5' }}>
          We've sent a 6-digit code to <strong>{emailOrPhone}</strong>. Please enter it below to complete your registration.
        </p>

        {error && <div style={{ color: 'red', backgroundColor: '#ffe6e6', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* OTP Input Boxes */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                value={data}
                disabled={isExpired || loading}
                onChange={(e) => handleChange(e.target, index)}
                onFocus={(e) => e.target.select()}
                style={{
                  width: '40px', height: '50px', fontSize: '24px', textAlign: 'center',
                  border: '1px solid #ccc', borderRadius: '8px', outline: 'none',
                  backgroundColor: isExpired ? '#f5f5f5' : 'white',
                  transition: 'border-color 0.2s'
                }}
                onFocusCapture={(e) => e.target.style.borderColor = '#008751'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              />
            ))}
          </div>

          {/* The 5-Minute Timer */}
          <div style={{ marginBottom: '20px', fontSize: '15px', fontWeight: 'bold', color: isExpired ? 'red' : '#008751' }}>
            {isExpired ? '⏱️ Code Expired' : `⏱️ Time remaining: ${formattedTime}`}
          </div>

          {/* Actions */}
          <button type="submit" disabled={isExpired || loading} style={{ width: '100%', padding: '12px', backgroundColor: isExpired ? '#ccc' : '#008751', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: isExpired ? 'not-allowed' : 'pointer', marginBottom: '15px', transition: 'background-color 0.3s' }}>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
          <button type="button" onClick={onCancel} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' }}>
            Cancel
          </button>
          
          <button 
            type="button"
            onClick={() => { setTimeLeft(300); setOtp(['','','','','','']); setError(''); onResend(); }} 
            disabled={!isExpired} 
            style={{ background: 'none', border: 'none', color: isExpired ? '#008751' : '#ccc', cursor: isExpired ? 'pointer' : 'not-allowed', fontWeight: 'bold' }}>
            Resend Code
          </button>
        </div>

      </div>
    </div>
  );
};

export default OtpVerification;