import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [showModal, setShowModal] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  // Database-driven state 
  const [votedPositions, setVotedPositions] = useState({
    President: false,
    Governor: false
  });

  useEffect(() => {
    const initializeDashboard = async () => {
      // IMPORTANT: Ensure this key matches exactly what you save in your Login.jsx
      const token = localStorage.getItem('voterToken'); 
      
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        // Fetch Candidates and Voter Status in parallel with the VIP Token attached
        const [ballotRes, statusRes] = await Promise.all([
          axios.get('https://localhost:7138/api/candidates', { 
            headers: { Authorization: `Bearer ${token}` } 
          }),
          axios.get('https://localhost:7138/api/voter/status', { 
            headers: { Authorization: `Bearer ${token}` } 
          })
        ]);

        setCandidates(ballotRes.data);
        
        // Lock the UI based on the database response
        setVotedPositions({
          President: statusRes.data.hasVotedPresident,
          Governor: statusRes.data.hasVotedGovernor
        });

      } catch (error) {
        console.error("Dashboard init error:", error);
        // Handle unauthorized (expired token) by redirecting to login
        if (error.response?.status === 401) {
           localStorage.removeItem('voterToken');
           navigate('/login');
        } else {
           setMessage({ text: "Failed to load booth data. Please check your connection.", type: 'error' });
        }
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, [navigate]);

  const initiateVote = (candidateId) => {
    setSelectedCandidateId(candidateId); 
    setShowModal(true); 
  };

  const confirmVote = async () => {
    if (!selectedCandidateId) return;
    
    setShowModal(false);
    setIsSubmitting(true);
    setMessage({ text: '', type: '' });
    
    const token = localStorage.getItem('voterToken');
    const votedCandidate = candidates.find(c => c.id === selectedCandidateId);
    
    try {
      await axios.post('https://localhost:7138/api/vote/cast', 
        { candidateId: selectedCandidateId },
        { headers: { Authorization: `Bearer ${token}` } } 
      );
      
      setMessage({ text: "Vote securely cast! Your choice has been recorded.", type: 'success' });
      
      // Update UI state based on successful database transaction
      if (votedCandidate) {
        setVotedPositions(prev => ({ ...prev, [votedCandidate.position]: true }));
      }
    } catch (error) {
      setMessage({ text: error.response?.data || "Failed to cast vote. Please try again.", type: 'error' });
    } finally {
      setIsSubmitting(false);
      setSelectedCandidateId(null); 
    }
  };

  const handleLogout = () => {
    // Clear the security pass and redirect
    localStorage.removeItem('voterToken');
    navigate('/login');
  };

  if (loading) return (
    <div style={{ textAlign: 'center', marginTop: '100px', fontSize: '20px', color: '#008751', fontWeight: 'bold' }}>
      Establishing Connection to Voting Servers...
    </div>
  );

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', fontFamily: 'sans-serif' }}>
      
      {/* Top Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #008751', paddingBottom: '15px', marginBottom: '30px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>EEVotingSystem 2027</h2>
        <button onClick={handleLogout} style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', transition: 'background-color 0.2s' }} onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'} onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}>
          Secure Logout
        </button>
      </div>

      {/* Official Banner */}
      <div style={{ backgroundColor: '#008751', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: '0 0 10px 0' }}>2027 Official Voting Booth</h2>
        <p style={{ margin: '0', fontSize: '15px' }}>Please cast your vote carefully. Your choice is encrypted, final, and strictly anonymous.</p>
      </div>

      {/* Alert Messages */}
      {message.text && (
        <div style={{ padding: '15px', marginBottom: '20px', borderRadius: '5px', backgroundColor: message.type === 'success' ? '#e6ffe6' : '#ffe6e6', color: message.type === 'success' ? '#008751' : 'red', border: `1px solid ${message.type === 'success' ? '#008751' : 'red'}`, fontWeight: 'bold', textAlign: 'center' }}>
          {message.type === 'success' ? 'Success ' : 'Warning '}{message.text}
        </div>
      )}

      {/* Presidential Section */}
      <h3 style={{ borderBottom: '2px solid #008751', paddingBottom: '10px', color: '#333' }}>Presidential Candidates</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        {candidates.filter(c => c.position === 'President').map(candidate => (
          <CandidateCard 
            key={candidate.id} 
            candidate={candidate} 
            isVoted={votedPositions.President} 
            onVote={() => initiateVote(candidate.id)} 
          />
        ))}
      </div>

      {/* Gubernatorial Section */}
      <h3 style={{ borderBottom: '2px solid #008751', paddingBottom: '10px', marginTop: '40px', color: '#333' }}>Gubernatorial Candidates (Your State)</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px', paddingBottom: '40px' }}>
        {candidates.filter(c => c.position === 'Governor').map(candidate => (
          <CandidateCard 
            key={candidate.id} 
            candidate={candidate} 
            isVoted={votedPositions.Governor} 
            onVote={() => initiateVote(candidate.id)} 
          />
        ))}
      </div>

      {/* CONFIRMATION MODAL */}
      {showModal && (
        <ConfirmationModal 
          onCancel={() => setShowModal(false)} 
          onConfirm={confirmVote} 
          isLoading={isSubmitting} 
        />
      )}
    </div>
  );
};

//  MODULAR UI COMPONENTS 

const CandidateCard = ({ candidate, isVoted, onVote }) => (
  <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '20px', backgroundColor: '#fff', opacity: isVoted ? 0.6 : 1, transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }} onMouseOver={(e) => { if(!isVoted) { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.1)'; } }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 5px rgba(0,0,0,0.05)'; }}>
    
    <div style={{ height: '220px', backgroundColor: '#f4f4f4', borderRadius: '6px', marginBottom: '15px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #eee' }}>
       {candidate.imageUrl ? (
         <img src={candidate.imageUrl} alt={candidate.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
       ) : (
         <div style={{ textAlign: 'center', color: '#aaa' }}>
            <span style={{ fontSize: '50px' }}>👤</span>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px' }}>No Photo</p>
         </div>
       )}
    </div>
    
    <h4 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{candidate.fullName}</h4>
    {candidate.runningMateName && <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: '#666' }}>Vice/Deputy: {candidate.runningMateName}</p>}
    <div style={{ marginBottom: '15px' }}>
      <span style={{ fontWeight: 'bold', color: '#008751', fontSize: '16px', backgroundColor: '#e6ffe6', padding: '4px 8px', borderRadius: '4px' }}>{candidate.party}</span>
    </div>
    
    <button 
      disabled={isVoted} 
      onClick={onVote} 
      style={{ width: '100%', padding: '12px', backgroundColor: isVoted ? '#6c757d' : '#008751', color: 'white', border: 'none', borderRadius: '5px', cursor: isVoted ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '16px', transition: 'background-color 0.2s' }}
      onMouseOver={(e) => { if (!isVoted) e.target.style.backgroundColor = '#006b3f' }}
      onMouseOut={(e) => { if (!isVoted) e.target.style.backgroundColor = '#008751' }}
    >
      {isVoted ? 'Voted' : `Vote for ${candidate.party}`}
    </button>
  </div>
);

const ConfirmationModal = ({ onCancel, onConfirm, isLoading }) => (
  <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(3px)' }}>
    <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', maxWidth: '400px', width: '90%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
      <h3 style={{ color: '#d9534f', marginTop: 0, fontSize: '22px' }}>Confirm Your Vote</h3>
      <p style={{ fontSize: '16px', color: '#333', marginBottom: '30px', lineHeight: '1.5' }}>
        Are you sure? This vote <strong>cannot be reversed</strong>.
      </p>
      <div style={{ display: 'flex', gap: '15px' }}>
        <button onClick={onCancel} disabled={isLoading} style={{ flex: 1, padding: '12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
          No, Go Back
        </button>
        <button onClick={onConfirm} disabled={isLoading} style={{ flex: 1, padding: '12px', backgroundColor: '#008751', color: 'white', border: 'none', borderRadius: '5px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '16px', opacity: isLoading ? 0.7 : 1 }}>
          {isLoading ? 'Encrypting...' : 'Yes, Cast Vote'}
        </button>
      </div>
    </div>
  </div>
);

export default Dashboard;