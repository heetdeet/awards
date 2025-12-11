// src/pages/Profile.tsx
import { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, Chip, Divider, List, ListItem, ListItemText } from '@mui/material';
import { motion } from 'framer-motion';
import api from '../api';

interface User {
  id: number;
  username: string;
  email: string;
  role_id: number;
}

const roleLabels: Record<number, string> = {
  1: 'Администратор',
  2: 'Модератор',
  3: 'Сотрудник'
};

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me'); // ← создадим этот маршрут
        setUser(res.data);
      } catch (err) {
        console.error('❌ Ошибка загрузки профиля:', err);
        // fallback to localStorage
        const localUser = localStorage.getItem('user');
        if (localUser) setUser(JSON.parse(localUser));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const exportData = () => {
    if (!user) return;
    const dataStr = JSON.stringify(user, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `профиль_${user.username}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (loading) {
    return (
      <Box sx={{ p: 2, textAlign: 'center', mt: 4 }}>
        <Typography>Загрузка профиля...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" fontWeight="bold" color="#005587" gutterBottom>
          👤 Профиль пользователя
        </Typography>

        <Paper sx={{ p: 4, maxWidth: 700, mx: 'auto' }}>
          <Typography variant="h5" gutterBottom>
            {user?.username}
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            <Chip label={`ID: ${user?.id}`} size="small" />
            <Chip 
              label={`Роль: ${roleLabels[user?.role_id || 3]}`} 
              color={user?.role_id === 1 ? 'error' : user?.role_id === 2 ? 'warning' : 'primary'} 
              size="small" 
            />
            {user?.email && <Chip label={user.email} size="small" />}
          </Box>

          <List dense>
            <ListItem>
              <ListItemText 
                primary="Права доступа" 
                secondary="Просмотр, редактирование, экспорт (в зависимости от роли)"
              />
            </ListItem>
          </List>

          <Box sx={{ mt: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={exportData}
            >
              📥 Экспорт данных
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={handleLogout}
            >
              🚪 Выйти из системы
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
}