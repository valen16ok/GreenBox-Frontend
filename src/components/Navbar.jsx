import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  
  // Responsive State Management
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const token = localStorage.getItem('voterToken');

  // Listen for screen size changes to toggle mobile mode
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      // Auto-close the menu if the user rotates their tablet or stretches the window
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false); 
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('voterToken');
    setIsMobileMenuOpen(false); // Close menu on logout
    navigate('/login');
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  // Dynamic styling for NavLinks
  const getNavLinkStyle = ({ isActive }) => ({
    color: isActive ? '#008751' : 'white',
    backgroundColor: isActive ? 'white' : 'transparent',
    padding: '10px 15px',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'all 0.3s',
    display: 'block',
    width: isMobile ? '100%' : 'auto',
    textAlign: 'center',
    boxSizing: 'border-box'
  });

  // --- INLINE STYLES ---
  const navContainerStyle = {
    backgroundColor: '#008751',
    padding: '15px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: 'white',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    position: 'relative', // Crucial for absolutely positioning the mobile dropdown
    zIndex: 1000
  };

  const linksContainerDesktopStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  };

  const linksContainerMobileStyle = {
    display: isMobileMenuOpen ? 'flex' : 'none',
    flexDirection: 'column',
    position: 'absolute',
    top: '100%', // Pushes the menu right below the navbar
    left: 0,
    width: '100%',
    backgroundColor: '#008751',
    padding: '20px 30px',
    gap: '15px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    boxSizing: 'border-box'
  };

  const hamburgerStyle = {
    display: isMobile ? 'block' : 'none',
    fontSize: '28px',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    color: 'white',
    padding: 0
  };

  return (
    <nav style={navContainerStyle}>
      
      {/* Brand / Logo Area */}
      <div style={{ fontWeight: 'bold', fontSize: '24px', letterSpacing: '1px' }}>
        <NavLink to="/" onClick={closeMenu} style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img 
            src="/Nigerian Flag.png" 
            alt="Nigerian Flag" 
            style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} 
          />
          Home Page
        </NavLink>
      </div>

      {/* Hamburger Icon */}
      <button 
        style={hamburgerStyle} 
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle Menu"
      >
        {isMobileMenuOpen ? '✖' : '☰'}
      </button>

      {/* Navigation Links */}
      <div style={isMobile ? linksContainerMobileStyle : linksContainerDesktopStyle}>
        
        <NavLink to="/state-guide" style={getNavLinkStyle} onClick={closeMenu}>
          State ID Guide
        </NavLink>

        <NavLink to="/results" style={getNavLinkStyle} onClick={closeMenu}>
          Live Results
        </NavLink>

        {token ? (
          <>
            <NavLink to="/dashboard" style={getNavLinkStyle} onClick={closeMenu}>
              Voting Booth
            </NavLink>
            <button 
              onClick={handleLogout} 
              style={{ 
                backgroundColor: 'transparent', 
                border: '1px solid white', 
                color: 'white', 
                padding: '10px 15px', 
                borderRadius: '5px', 
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s',
                width: isMobile ? '100%' : 'auto'
              }}
              onMouseOver={(e) => { e.target.style.backgroundColor = 'white'; e.target.style.color = '#008751'; }}
              onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = 'white'; }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" style={getNavLinkStyle} onClick={closeMenu}>
              Login
            </NavLink>
            <NavLink to="/register" style={getNavLinkStyle} onClick={closeMenu}>
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

// import { NavLink, useNavigate } from 'react-router-dom';

// const Navbar = () => {
//   const navigate = useNavigate();
  
//   // Check if the user has a VIP wristband (Updated to 'voterToken' to match Login & Dashboard)
//   const token = localStorage.getItem('voterToken');

//   const handleLogout = () => {
//     localStorage.removeItem('voterToken'); // Updated to remove the correct token
//     navigate('/login');
//   };

//   // Helper function to handle active/inactive styling
//   const getNavLinkStyle = ({ isActive }) => ({
//     color: isActive ? '#008751' : 'white',
//     backgroundColor: isActive ? 'white' : 'transparent',
//     padding: '8px 15px',
//     borderRadius: '5px',
//     textDecoration: 'none',
//     fontWeight: 'bold',
//     transition: 'all 0.3s'
//   });

//   return (
//     <nav style={{ 
//       backgroundColor: '#008751', 
//       padding: '15px 30px', 
//       display: 'flex', 
//       justifyContent: 'space-between', 
//       alignItems: 'center', 
//       color: 'white',
//       boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
//     }}>
      
//       {/* Brand / Logo Area */}
//       <div style={{ fontWeight: 'bold', fontSize: '24px', letterSpacing: '1px' }}>
//         <NavLink to="/" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
//           <img 
//             src="/Nigerian Flag.png" 
//             alt="Nigerian Flag" 
//             style={{ 
//               width: '32px', 
//               height: '32px', 
//               objectFit: 'cover', 
//               borderRadius: '4px',
//               boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
//             }} 
//           />
//           Home Page
//         </NavLink>
//       </div>

//       {/* Navigation Links */}
//       <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
//         {/* State ID Guide Link */}
//         <NavLink to="/state-guide" style={getNavLinkStyle}>
//           State ID Guide
//         </NavLink>

//         {/* Live Results Link */}
//         <NavLink to="/results" style={getNavLinkStyle}>
//           Live Results
//         </NavLink>

//         {token ? (
//           // IF LOGGED IN: Show Dashboard and Logout
//           <>
//             <NavLink to="/dashboard" style={getNavLinkStyle}>
//               Voting Booth
//             </NavLink>
//             <button 
//               onClick={handleLogout} 
//               style={{ 
//                 backgroundColor: 'transparent', 
//                 border: '1px solid white', 
//                 color: 'white', 
//                 padding: '8px 15px', 
//                 borderRadius: '5px', 
//                 cursor: 'pointer',
//                 fontWeight: 'bold',
//                 transition: 'all 0.3s'
//               }}
//               onMouseOver={(e) => { e.target.style.backgroundColor = 'white'; e.target.style.color = '#008751'; }}
//               onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = 'white'; }}
//             >
//               Logout
//             </button>
//           </>
//         ) : (
//           // IF LOGGED OUT: Show Login and Register
//           <>
//             <NavLink to="/login" style={getNavLinkStyle}>
//               Login
//             </NavLink>
//             <NavLink to="/register" style={getNavLinkStyle}>
//               Register
//             </NavLink>
//           </>
//         )}
//       </div>
//     </nav>
//   );
// };

// export default Navbar;