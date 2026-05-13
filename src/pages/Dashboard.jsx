import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Pop-up modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  // NEW: State to track which positions have been voted for
  const [votedPositions, setVotedPositions] = useState({
    President: false,
    Governor: false
  });

  useEffect(() => {
    const fetchBallot = async () => {
      const token = localStorage.getItem('voterToken');
      if (!token) {
        navigate('/login'); 
        return;
      }

      // Check local storage to see if they already voted in previous sessions
      setVotedPositions({
        President: localStorage.getItem('hasVotedPresident') === 'true',
        Governor: localStorage.getItem('hasVotedGovernor') === 'true'
      });

      try {
        const response = await api.get('/candidates', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCandidates(response.data);
      } catch (error) {
        console.error("Failed to load ballot:", error);
        setMessage({ text: "Failed to connect to the secure election server.", type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchBallot();
  }, [navigate]);

  const initiateVote = (candidateId) => {
    setSelectedCandidateId(candidateId); 
    setShowModal(true); 
  };

  const cancelVote = () => {
    setShowModal(false); 
    setSelectedCandidateId(null); 
  };

  const confirmVote = async () => {
    setShowModal(false); 
    setMessage({ text: '', type: '' });
    
    const token = localStorage.getItem('voterToken');
    // Find out which candidate they just voted for
    const votedCandidate = candidates.find(c => c.id === selectedCandidateId);
    
    try {
      const response = await api.post('/vote/cast', 
        { candidateId: selectedCandidateId },
        { headers: { Authorization: `Bearer ${token}` } } 
      );
      
      setMessage({ text: response.data.message || "Vote securely cast!", type: 'success' });
      
      // NEW: If successful, lock the buttons for this position!
      if (votedCandidate) {
        setVotedPositions(prev => ({ ...prev, [votedCandidate.position]: true }));
        localStorage.setItem(`hasVoted${votedCandidate.position}`, 'true');
      }

    } catch (error) {
      setMessage({ text: error.response?.data || "Failed to cast vote.", type: 'error' });
    } finally {
      setSelectedCandidateId(null); 
    }
  };

  const handleLogout = () => {
    // Clear all security passes and voting memory on logout
    localStorage.removeItem('voterToken');
    localStorage.removeItem('hasVotedPresident');
    localStorage.removeItem('hasVotedGovernor');
    navigate('/login');
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px', fontSize: '20px' }}>Loading the secure voting booth...</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', fontFamily: 'sans-serif', position: 'relative' }}>
      
      {/* Top Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #008751', paddingBottom: '15px', marginBottom: '30px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>EEVotingSystem 2027</h2>
        <button 
          onClick={handleLogout} 
          style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          Secure Logout
        </button>
      </div>

      <div style={{ backgroundColor: '#008751', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
        <h2 style={{ margin: '0 0 10px 0' }}>2027 Official Voting Booth</h2>
        <p style={{ margin: '0' }}>Please cast your vote carefully. Your choice is final and strictly anonymous.</p>
      </div>

      {message.text && (
        <div style={{ 
          padding: '15px', 
          marginBottom: '20px', 
          borderRadius: '5px', 
          backgroundColor: message.type === 'success' ? '#e6ffe6' : '#ffe6e6',
          color: message.type === 'success' ? '#008751' : 'red',
          border: `1px solid ${message.type === 'success' ? '#008751' : 'red'}`,
          fontWeight: 'bold',
          textAlign: 'center'
        }}>
          {message.text}
        </div>
      )}

      {/* --- Presidential Section --- */}
      <h3 style={{ borderBottom: '2px solid #008751', paddingBottom: '10px' }}>Presidential Candidates</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        {candidates.filter(c => c.position === 'President').map(candidate => (
          <div key={candidate.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '20px', backgroundColor: '#fff', opacity: votedPositions.President ? 0.7 : 1 }}>
            
            {/* NEW: The Candidate Image Box */}
            <div style={{ width: '100%', height: '220px', backgroundColor: '#f4f4f4', borderRadius: '6px', marginBottom: '15px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #eee' }}>
              {candidate.imageUrl ? (
                <img 
                  src={candidate.imageUrl} 
                  alt={candidate.fullName} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} 
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#aaa' }}>
                  <span style={{ fontSize: '50px' }}>👤</span>
                  <p style={{ margin: '5px 0 0 0', fontSize: '12px' }}>No Photo Available</p>
                </div>
              )}
            </div>

            <h4 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{candidate.fullName}</h4>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>Vice President: {candidate.runningMateName}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ fontWeight: 'bold', color: '#008751', fontSize: '16px' }}>{candidate.party}</span>
            </div>
            
            <button 
              disabled={votedPositions.President}
              onClick={() => initiateVote(candidate.id)}
              style={{ 
                width: '100%', padding: '12px', 
                backgroundColor: votedPositions.President ? '#6c757d' : '#008751', 
                color: 'white', border: 'none', borderRadius: '5px', 
                cursor: votedPositions.President ? 'not-allowed' : 'pointer', 
                fontWeight: 'bold', fontSize: '16px', transition: 'background-color 0.3s' 
              }}
              onMouseOver={(e) => { if (!votedPositions.President) e.target.style.backgroundColor = '#006b3f' }}
              onMouseOut={(e) => { if (!votedPositions.President) e.target.style.backgroundColor = '#008751' }}
            >
              {votedPositions.President ? '✅ Voted' : `Vote for ${candidate.party}`}
            </button>
          </div>
        ))}
      </div>

      {/* --- Gubernatorial Section --- */}
      <h3 style={{ borderBottom: '2px solid #008751', paddingBottom: '10px', marginTop: '40px' }}>
        Gubernatorial Candidates (Your State)
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px', paddingBottom: '40px' }}>
        {candidates.filter(c => c.position === 'Governor').map(candidate => (
          <div key={candidate.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '20px', backgroundColor: '#fff', opacity: votedPositions.Governor ? 0.7 : 1 }}>
            <h4 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '18px' }}>{candidate.fullName}</h4>
            <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>Deputy: {candidate.runningMateName}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ fontWeight: 'bold', color: '#008751', fontSize: '16px' }}>{candidate.party}</span>
            </div>
            
            <button 
              disabled={votedPositions.Governor}
              onClick={() => initiateVote(candidate.id)}
              style={{ 
                width: '100%', padding: '12px', 
                backgroundColor: votedPositions.Governor ? '#6c757d' : '#008751', 
                color: 'white', border: 'none', borderRadius: '5px', 
                cursor: votedPositions.Governor ? 'not-allowed' : 'pointer', 
                fontWeight: 'bold', fontSize: '16px', transition: 'background-color 0.3s' 
              }}
              onMouseOver={(e) => { if (!votedPositions.Governor) e.target.style.backgroundColor = '#006b3f' }}
              onMouseOut={(e) => { if (!votedPositions.Governor) e.target.style.backgroundColor = '#008751' }}
            >
              {votedPositions.Governor ? '✅ Voted' : `Vote for ${candidate.party}`}
            </button>
          </div>
        ))}
      </div>

      {/* THE CONFIRMATION MODAL */}
      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.6)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          zIndex: 1000 
        }}>
          <div style={{ 
            backgroundColor: 'white', padding: '30px', borderRadius: '8px', 
            maxWidth: '400px', width: '90%', textAlign: 'center', 
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)' 
          }}>
            <h3 style={{ color: '#d9534f', marginTop: 0, fontSize: '22px' }}>⚠️ Confirm Your Vote</h3>
            <p style={{ fontSize: '16px', color: '#333', marginBottom: '30px', lineHeight: '1.5' }}>
              Are you sure? Your vote is final and cannot be reversed.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px' }}>
              <button 
                onClick={cancelVote} 
                style={{ flex: 1, padding: '12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
                No, Go Back
              </button>
              <button 
                onClick={confirmVote} 
                style={{ flex: 1, padding: '12px', backgroundColor: '#008751', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
                Yes, Cast Vote
              </button>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default Dashboard;