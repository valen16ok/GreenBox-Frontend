import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// Mock data for the news articles
const initialNews = [
  {
    id: 1,
    title: "INEC Deploys New Biometric Scanners Across All States",
    date: "April 10, 2026",
    summary: "In preparation for the 2027 general elections, the electoral commission has begun the deployment of advanced facial recognition systems to ensure a fraud-free voting process.",
    imageUrl: "https://images.unsplash.com/photo-1555849776-932f91df0104?auto=format&fit=crop&q=80&w=600",
    category: "Technology"
  },
  {
    id: 2,
    title: "Presidential Candidates Announce Key Economic Policies",
    date: "April 8, 2026",
    summary: "The top frontrunners have released their manifestos this week, heavily focusing on power grid revitalization, tech infrastructure, and youth employment.",
    imageUrl: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600",
    category: "Politics"
  },
  {
    id: 3,
    title: "Voter Registration Surges by 40% Among Youth",
    date: "April 5, 2026",
    summary: "Recent statistics show a massive influx of newly registered voters between the ages of 18 and 25, largely attributed to the new mobile-friendly EEVotingSystem.",
    imageUrl: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&q=80&w=600",
    category: "Demographics"
  },
  {
    id: 4,
    title: "Security Agencies Assure Safe Gubernatorial Polls",
    date: "April 2, 2026",
    summary: "A joint task force has guaranteed strict security measures will be implemented across all 36 states to protect polling units and election staff.",
    imageUrl: "https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&q=80&w=600",
    category: "Security"
  }
];

function ElectionNews() {
  const [articles] = useState(initialNews);

  return (
    <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', padding: '40px 20px', fontFamily: 'sans-serif' }}>
      
      {/* Top Navigation Bar */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #008751', paddingBottom: '15px', marginBottom: '40px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>EEVotingSystem 2027</h2>
        <div>
          <Link to="/login" style={{ marginRight: '15px', color: '#008751', textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
          <Link to="/live-results" style={{ color: '#008751', textDecoration: 'none', fontWeight: 'bold' }}>Live Results</Link>
        </div>
      </div>

      {/* Page Header */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: '#008751', margin: '0 0 10px 0', fontSize: '36px' }}>Election News Hub</h1>
        <p style={{ color: '#666', fontSize: '18px', margin: 0 }}>Stay informed with the latest updates on the 2027 General Elections.</p>
      </div>

      {/* News Grid */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        {articles.map((article) => (
          <div key={article.id} style={{ backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: 'transform 0.2s', cursor: 'pointer' }} 
               onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
               onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            
            {/* Article Image */}
            <div style={{ height: '200px', backgroundImage: `url(${article.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '15px', left: '15px', backgroundColor: '#008751', color: 'white', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                {article.category}
              </span>
            </div>

            {/* Article Content */}
            <div style={{ padding: '20px' }}>
              <p style={{ color: '#888', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>{article.date}</p>
              <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '20px', lineHeight: '1.3' }}>{article.title}</h3>
              <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.5', marginBottom: '20px' }}>
                {article.summary}
              </p>
              <button style={{ backgroundColor: 'transparent', color: '#008751', border: '1px solid #008751', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.3s' }}
                      onMouseOver={(e) => { e.target.style.backgroundColor = '#008751'; e.target.style.color = '#fff'; }}
                      onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#008751'; }}>
                Read Full Story →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ElectionNews;