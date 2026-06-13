import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function ElectionNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // LIVE COUNTDOWN TIMER STATE
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isElectionOver, setIsElectionOver] = useState(false);

  useEffect(() => {
    const fetchLiveNews = async () => {
      try {
        const response = await axios.get('https://localhost:7138/api/news/scrape');
        setArticles(response.data);
      } catch (err) {
        console.error("Scraping connection error:", err);
        setError("Failed to fetch live news. Please check your network connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchLiveNews();
  }, []);

  // COUNTDOWN EFFECT 
  useEffect(() => {
    // Target date: Saturday, 27th of June, 2026 at 6:00 PM (Polls Closing)
    const targetDate = new Date('2026-06-27T18:00:00').getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else {
        clearInterval(timer);
        setIsElectionOver(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', padding: '40px 20px', fontFamily: 'sans-serif' }}>
      
      {/* Top Navigation Bar */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #008751', paddingBottom: '15px', marginBottom: '40px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>The 2027 Nigerian General Elections</h2>
        <div>
          <Link to="/login" style={{ marginRight: '15px', color: '#008751', textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
          <Link to="/results" style={{ color: '#008751', textDecoration: 'none', fontWeight: 'bold' }}>Live Results</Link>
        </div>
      </div>

      {/* Page Header */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: '#008751', margin: '0 0 10px 0', fontSize: '36px' }}>Live Election News Hub</h1>
        <p style={{ color: '#666', fontSize: '18px', margin: 0 }}>Auto-curated updates pulled directly from live national broadcasting sources.</p>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '50px', fontSize: '20px', color: '#008751', fontWeight: 'bold' }}>Fetching the latest news...</div>}
      {error && <div style={{ textAlign: 'center', color: 'red', padding: '20px', backgroundColor: '#ffe6e6', borderRadius: '8px', maxWidth: '600px', margin: '0 auto' }}>{error}</div>}

      {/* Main Content + Sidebar */}
      {!loading && !error && (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          
          {/* LEFT COLUMN: The News Grid (Takes up 70% of space) */}
          <div style={{ flex: '3', minWidth: '60%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
              {articles.map((article) => (
                <div key={article.id} style={{ backgroundColor: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  
                  <div style={{ height: '200px', backgroundImage: `url(${article.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', borderBottom: '3px solid #008751' }}>
                    <span style={{ position: 'absolute', top: '15px', left: '15px', backgroundColor: '#008751', color: 'white', padding: '5px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      {article.category}
                    </span>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <p style={{ color: '#888', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>{article.date}</p>
                    <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '20px', lineHeight: '1.3' }}>{article.title}</h3>
                    <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.5', marginBottom: '20px', flexGrow: 1 }}>
                      {article.summary}
                    </p>
                    <a href={article.articleUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', backgroundColor: '#f8f9fa', color: '#008751', border: '1px solid #008751', padding: '10px 15px', borderRadius: '4px', fontWeight: 'bold', transition: 'all 0.3s' }} onMouseOver={(e) => { e.target.style.backgroundColor = '#008751'; e.target.style.color = '#fff'; }} onMouseOut={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.color = '#008751'; }}>
                      Read Source Article ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: The Aesthetic Sidebar (Takes up 30% of space) */}
          <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Widget 1: Countdown (LIVE TRACKING APPLIED) */}
            <div style={{ backgroundColor: '#008751', color: 'white', padding: '25px', borderRadius: '10px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '20px' }}>2027 General Elections</h3>
              <p style={{ margin: '0 0 15px 0', fontSize: '14px', opacity: '0.9' }}>
                {isElectionOver ? "Polls are now officially closed" : "Time remaining until polls close:"}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', fontWeight: 'bold' }}>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '6px', width: '58px' }}>
                  <div style={{ fontSize: '22px' }}>{String(timeLeft.days).padStart(2, '0')}</div>
                  <div style={{ fontSize: '9px', textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>Days</div>
                </div>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '6px', width: '58px' }}>
                  <div style={{ fontSize: '22px' }}>{String(timeLeft.hours).padStart(2, '0')}</div>
                  <div style={{ fontSize: '9px', textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>Hours</div>
                </div>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '6px', width: '58px' }}>
                  <div style={{ fontSize: '22px' }}>{String(timeLeft.minutes).padStart(2, '0')}</div>
                  <div style={{ fontSize: '9px', textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>Mins</div>
                </div>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '6px', width: '58px' }}>
                  <div style={{ fontSize: '22px' }}>{String(timeLeft.seconds).padStart(2, '0')}</div>
                  <div style={{ fontSize: '9px', textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>Secs</div>
                </div>
              </div>
            </div>

            {/* Widget 2: Trending Tags */}
            <div style={{ backgroundColor: '#fff', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
              <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#333', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>Trending Topics</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {['#INEC', '#NigeriaDecides', '#VoterRegistration', '#Democracy', '#Biometrics'].map(tag => (
                  <span key={tag} style={{ backgroundColor: '#e6ffe6', color: '#008751', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Widget 3: Helpdesk */}
            <div style={{ backgroundColor: '#fff', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderLeft: '4px solid #008751' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#333' }}>Voter Helpdesk</h3>
              <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666', lineHeight: '1.5' }}>Having trouble registering your biometrics? Our support team is available 24/7.</p>
              <button style={{ width: '100%', padding: '10px', backgroundColor: '#333', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
                Contact Support
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default ElectionNews;