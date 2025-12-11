// src/pages/Dashboard.tsx (обновлённый)
import { Box, useMediaQuery } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Home from './dashboard/Home';
import Employees from './dashboard/Employees';
import Awards from './dashboard/Awards';
import Analytics from './dashboard/Analytics';
import Profile from './Profile';

export default function Dashboard() {
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:600px)');

  const renderContent = () => {
    switch (location.pathname) {
      case '/dashboard/': return <Home />;
      case '/dashboard/employees': return <Employees />;
      case '/dashboard/awards': return <Awards />;
      case '/dashboard/analytics': return <Analytics />;
      case '/dashboard/profile': return <Profile />;
      default: return <Home />;
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {!isMobile && <Sidebar />}
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: '#f8fafc',
          p: 2,
          pt: isMobile ? 8 : 2
        }}
      >
        {renderContent()}
      </Box>
    </Box>
  );
}