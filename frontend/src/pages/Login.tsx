// src/pages/Login.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
  Divider
} from '@mui/material';
import { motion } from 'framer-motion';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      // Отправка запроса на /api/auth/login
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка входа');

      // Сохраняем токен и пользователя
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Переход в систему
      navigate('/dashboard', { replace: true });

    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f8fafc'
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Paper
          sx={{
            p: 4,
            width: 400,
            borderRadius: 2,
            boxShadow: 3
          }}
        >
          <Typography
            variant="h4"
            fontWeight="bold"
            color="#005587"
            align="center"
            gutterBottom
          >
            🏆 Реестр наград
          </Typography>
          <Typography
            variant="subtitle1"
            color="text.secondary"
            align="center"
            mb={3}
          >
            Госкорпорация «Росатом»
          </Typography>

          {error && (
            <Typography color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Логин"
              fullWidth
              margin="dense"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
            <TextField
              label="Пароль"
              type="password"
              fullWidth
              margin="dense"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{
                mt: 3,
                py: 1.5,
                bgcolor: '#005587',
                '&:hover': { bgcolor: '#003f66' }
              }}
            >
              Войти
            </Button>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" align="center">
              <Link href="/register" color="primary">
                Зарегистрироваться
              </Link>
            </Typography>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
}