import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  
  // Check if the user has a VIP wristband (token)
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    // Shred the wristband and kick them back to the login screen
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav style={{ 
      backgroundColor: '#008751', 
      padding: '15px 30px', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      color: 'white',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      
      {/* Brand / Logo Area */}
      <div style={{ fontWeight: 'bold', fontSize: '24px', letterSpacing: '1px' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
          🇳🇬 GreenBox
        </Link>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
        {/* Everyone can always see the Live Results */}
        <Link to="/results" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
          Live Results
        </Link>

        {token ? (
          // IF LOGGED IN: Show Dashboard and Logout
          <>
            <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
              Voting Booth
            </Link>
            <button 
              onClick={handleLogout} 
              style={{ 
                backgroundColor: 'transparent', 
                border: '1px solid white', 
                color: 'white', 
                padding: '8px 15px', 
                borderRadius: '5px', 
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = 'white'; e.target.style.color = '#008751'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = 'white'; }}
            >
              Logout
            </button>
          </>
        ) : (
          // IF LOGGED OUT: Show Login and Register
          <>
            <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>
              Login
            </Link>
            <Link to="/register" style={{ 
              backgroundColor: 'white', 
              color: '#008751', 
              padding: '8px 15px', 
              borderRadius: '5px', 
              textDecoration: 'none', 
              fontWeight: 'bold' 
            }}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;