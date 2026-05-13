import { useState, useEffect } from 'react';
import api from '../services/api';

// Reusing the 36 states for the dropdown
const nigerianStates = [
  { id: 1, name: "Abia" }, { id: 2, name: "Adamawa" }, { id: 3, name: "Akwa Ibom" },
  { id: 4, name: "Anambra" }, { id: 5, name: "Bauchi" }, { id: 6, name: "Bayelsa" },
  { id: 7, name: "Benue" }, { id: 8, name: "Borno" }, { id: 9, name: "Cross River" },
  { id: 10, name: "Delta" }, { id: 11, name: "Ebonyi" }, { id: 12, name: "Edo" },
  { id: 13, name: "Ekiti" }, { id: 14, name: "Enugu" }, { id: 15, name: "Gombe" },
  { id: 16, name: "Imo" }, { id: 17, name: "Jigawa" }, { id: 18, name: "Kaduna" },
  { id: 19, name: "Kano" }, { id: 20, name: "Katsina" }, { id: 21, name: "Kebbi" },
  { id: 22, name: "Kogi" }, { id: 23, name: "Kwara" }, { id: 24, name: "Lagos" },
  { id: 25, name: "Nasarawa" }, { id: 26, name: "Niger" }, { id: 27, name: "Ogun" },
  { id: 28, name: "Ondo" }, { id: 29, name: "Osun" }, { id: 30, name: "Oyo" },
  { id: 31, name: "Plateau" }, { id: 32, name: "Rivers" }, { id: 33, name: "Sokoto" },
  { id: 34, name: "Taraba" }, { id: 35, name: "Yobe" }, { id: 36, name: "Zamfara" }
];

const LiveResults = () => {
  const [presidentialResults, setPresidentialResults] = useState([]);
  const [gubernatorialResults, setGubernatorialResults] = useState([]);
  const [selectedStateId, setSelectedStateId] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch Presidential results on component mount
  useEffect(() => {
    const fetchPresidential = async () => {
      try {
        const response = await api.get('/results/president');
        setPresidentialResults(response.data);
      } catch (error) {
        console.error("Failed to load presidential results", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPresidential();
    
    // Refresh results every 10 seconds for that "Live" feel
    const interval = setInterval(fetchPresidential, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Gubernatorial results whenever the state dropdown changes
  useEffect(() => {
    if (!selectedStateId) {
      setGubernatorialResults([]);
      return;
    }

    const fetchGubernatorial = async () => {
      try {
        const response = await api.get(`/results/governor/${selectedStateId}`);
        setGubernatorialResults(response.data);
      } catch (error) {
        console.error("Failed to load governor results", error);
      }
    };
    fetchGubernatorial();
  }, [selectedStateId]);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading Live Election Data...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      
      <div style={{ backgroundColor: '#111', color: '#fff', padding: '20px', borderRadius: '8px', marginBottom: '30px', textAlign: 'center', borderTop: '5px solid #008751' }}>
        <h2 style={{ margin: '0 0 10px 0', color: '#008751' }}>Live Election Results Center</h2>
        <p style={{ margin: '0', fontSize: '14px', color: '#ccc' }}>Real-time tally for the 2027 Nigerian Elections</p>
      </div>

      {/* --- PRESIDENTIAL RESULTS --- */}
      <h3 style={{ borderBottom: '2px solid #008751', paddingBottom: '10px' }}>Presidential Race (Nationwide)</h3>
      <div style={{ display: 'grid', gap: '15px', marginBottom: '40px' }}>
        {presidentialResults.map((candidate, index) => (
          <div key={candidate.candidateId} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
            
            <div style={{ fontSize: '24px', fontWeight: 'bold', marginRight: '20px', color: index === 0 ? '#008751' : '#666', minWidth: '40px', textAlign: 'center' }}>
              #{index + 1}
            </div>

            {/* NEW: Presidential Candidate Image Avatar */}
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginRight: '20px', border: index === 0 ? '3px solid #008751' : '2px solid #ddd' }}>
              {candidate.imageUrl ? (
                <img src={candidate.imageUrl} alt={candidate.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '28px', color: '#aaa' }}>👤</span>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 5px 0' }}>{candidate.name} ({candidate.party})</h4>
              <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>VP: {candidate.vicePresident}</p>
            </div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: index === 0 ? '#008751' : '#333' }}>
              {candidate.votes.toLocaleString()} Votes
            </div>
          </div>
        ))}
      </div>

      {/* --- GUBERNATORIAL RESULTS --- */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #008751', paddingBottom: '10px', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>Gubernatorial Races</h3>
        <select 
          value={selectedStateId} 
          onChange={(e) => setSelectedStateId(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        >
          <option value="">Select a State...</option>
          {nigerianStates.map(state => (
            <option key={state.id} value={state.id}>{state.name} State</option>
          ))}
        </select>
      </div>

      {!selectedStateId && (
        <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>Please select a state to view its gubernatorial election results.</p>
      )}

      {selectedStateId && gubernatorialResults.length > 0 && (
        <div style={{ display: 'grid', gap: '15px' }}>
          {gubernatorialResults.map((candidate, index) => (
            <div key={candidate.candidateId} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
              
              <div style={{ fontSize: '24px', fontWeight: 'bold', marginRight: '20px', color: index === 0 ? '#008751' : '#666', minWidth: '40px', textAlign: 'center' }}>
                #{index + 1}
              </div>

              {/* NEW: Gubernatorial Candidate Image Avatar */}
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginRight: '20px', border: index === 0 ? '3px solid #008751' : '2px solid #ddd' }}>
                {candidate.imageUrl ? (
                  <img src={candidate.imageUrl} alt={candidate.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '28px', color: '#aaa' }}>👤</span>
                )}
              </div>

              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 5px 0' }}>{candidate.name} ({candidate.party})</h4>
                <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>Deputy: {candidate.deputyGovernor}</p>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: index === 0 ? '#008751' : '#333' }}>
                {candidate.votes.toLocaleString()} Votes
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default LiveResults;