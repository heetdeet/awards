// src/components/Sidebar.tsx
import { Box, List, ListItem, ListItemIcon, ListItemText, Divider, Typography } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  EmojiEvents as AwardIcon,
  Analytics as AnalyticsIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  { text: 'Главная', icon: <DashboardIcon />, path: '' },
  { text: 'Сотрудники', icon: <PeopleIcon />, path: 'employees' },
  { text: 'Награды и поощрения', icon: <AwardIcon />, path: 'awards' },
  { text: 'Анализ', icon: <AnalyticsIcon />, path: 'analytics' },
  { text: 'Профиль', icon: <ProfileIcon />, path: '/profile' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <Box
      sx={{
        width: 240,
        flexShrink: 0,
        bgcolor: '#005587',
        color: 'white',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="h6" fontWeight="bold">
          🏆 Реестр наград
        </Typography>
        <Typography variant="caption">Росатом</Typography>
      </Box>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />

      <List sx={{ flex: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.text}
            onClick={() => navigate(`/dashboard/${item.path}`.replace('//', '/'))}
            sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            <ListItemIcon sx={{ color: 'white' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />

      <ListItem onClick={handleLogout}>
        <ListItemIcon sx={{ color: 'white' }}><LogoutIcon /></ListItemIcon>
        <ListItemText primary="Выйти" />
      </ListItem>
    </Box>
  );
}