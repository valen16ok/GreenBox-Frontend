import axios from 'axios';

// IMPORTANT: Replace the port number below with the actual HTTPS port your ASP.NET backend uses.
// You can find this in your backend's Properties/launchSettings.json file.

const api = axios.create({
  baseURL: 'https://localhost:7138/api', // <-- Updated to 7138!
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;