// src/components/EmployeesTable.tsx
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import api from '../api';

interface Employee {
  id: number;
  last_name: string;
  first_name: string;
  middle_name?: string;
  position?: string;
  hire_date: string;
  department_name?: string;
  department_id?: number;
}

interface Department {
  id: number;
  name: string;
}

export default function EmployeesTable() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [formData, setFormData] = useState({
    id: 0,
    last_name: '',
    first_name: '',
    middle_name: '',
    department_id: '',
    position: '',
    hire_date: ''
  });

  // Загрузка данных
  const loadData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        api.get<Employee[]>('/employees'),
        api.get<Department[]>('/departments').catch(() => ({ data: [] }))
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Открыть форму
  const handleOpenForm = (emp?: Partial<Employee>) => {
    const now = new Date().toISOString().split('T')[0];
    setFormData({
      id: emp?.id || 0,
      last_name: emp?.last_name || '',
      first_name: emp?.first_name || '',
      middle_name: emp?.middle_name || '',
      department_id: emp?.department_id?.toString() || '',
      position: emp?.position || '',
      hire_date: emp?.hire_date?.split('T')[0] || now
    });
    setOpenForm(true);
  };

  // Закрыть форму
  const handleCloseForm = () => {
    setOpenForm(false);
    setError(null);
    setSuccess(null);
  };

  // Изменение формы
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Сохранение
  const handleSubmit = async () => {
    try {
      if (formData.id) {
        await api.put(`/employees/${formData.id}`, formData);
        setSuccess('✅ Сотрудник обновлён');
      } else {
        await api.post('/employees', formData);
        setSuccess('✅ Сотрудник добавлен');
      }
      handleCloseForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Не удалось сохранить');
    }
  };

  // Удаление
  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить сотрудника?')) return;
    try {
      await api.delete(`/employees/${id}`);
      setSuccess('✅ Сотрудник удалён');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Не удалось удалить');
    }
  };

    const columns = [
    { field: 'id', headerName: 'ID', width: 90 },

    // САМАЯ ВАЖНАЯ ЧАСТЬ — ЭТА ЗАЩИТА РАБОТАЕТ ВСЕГДА
    {
        field: 'fullName',
        headerName: 'ФИО',
        width: 260,
        valueGetter: (value, row, column, apiRef) => {
        // value, row — могут быть undefined при инициализации
        if (!row) return '—';
        const last = row.last_name || '';
        const first = row.first_name || '';
        const middle = row.middle_name || '';
        return `${last} ${first} ${middle}`.trim() || '—';
        },
    },

    {
        field: 'department_name',
        headerName: 'Отдел',
        width: 200,
        valueGetter: (value, row) => (row?.department_name ? row.department_name : '—'),
    },

    {
        field: 'position',
        headerName: 'Должность',
        width: 180,
        valueGetter: (value, row) => row?.position || '—',
    },

    {
        field: 'hire_date',
        headerName: 'Дата приёма',
        width: 140,
        valueGetter: (value, row) => {
        if (!row?.hire_date) return '—';
        try {
            return new Date(row.hire_date).toLocaleDateString('ru-RU');
        } catch {
            return '—';
        }
        },
    },

    {
        field: 'actions',
        headerName: 'Действия',
        width: 180,
        sortable: false,
        filterable: false,
        renderCell: (params) => {
        // params.row здесь уже гарантированно есть
        return (
            <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
                size="small"
                variant="outlined"
                onClick={() => handleOpenForm('edit', params.row)}
            >
                📝
            </Button>
            <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() => handleDelete(params.row.id)}
            >
                Удалить
            </Button>
            </Box>
        );
        },
    },
    ];

  return (
    <Paper sx={{ p: 3, mt: 2, borderRadius: 2 }}>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} sx={{ mb: 2 }}>
          <Alert severity="error">{error}</Alert>
        </motion.div>
      )}
      {success && (
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} sx={{ mb: 2 }}>
          <Alert severity="success">{success}</Alert>
        </motion.div>
      )}

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          onClick={() => handleOpenForm()}
          sx={{ bgcolor: '#005587', '&:hover': { bgcolor: '#003f66' } }}
        >
          ➕ Добавить
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={employees}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick
          slots={{ toolbar: GridToolbar }}
          slotProps={{
            toolbar: { showQuickFilter: true }
          }}
        />
      </Box>

      {/* Модальное окно */}
      <Dialog open={openForm} onClose={handleCloseForm} maxWidth="sm" fullWidth>
        <DialogTitle>
          {formData.id ? 'Редактировать' : 'Добавить'} сотрудника
        </DialogTitle>
        <DialogContent>
          <TextField
            name="last_name"
            label="Фамилия *"
            fullWidth
            margin="dense"
            value={formData.last_name}
            onChange={handleChange}
            required
          />
          <TextField
            name="first_name"
            label="Имя *"
            fullWidth
            margin="dense"
            value={formData.first_name}
            onChange={handleChange}
            required
          />
          <TextField
            name="middle_name"
            label="Отчество"
            fullWidth
            margin="dense"
            value={formData.middle_name}
            onChange={handleChange}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Отдел *</InputLabel>
            <Select
              name="department_id"
              value={formData.department_id}
              onChange={handleChange}
              label="Отдел *"
              required
            >
              {departments.map(d => (
                <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            name="position"
            label="Должность"
            fullWidth
            margin="dense"
            value={formData.position}
            onChange={handleChange}
          />
          <TextField
            name="hire_date"
            label="Дата приёма *"
            type="date"
            fullWidth
            margin="dense"
            value={formData.hire_date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm}>Отмена</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{ bgcolor: '#005587', '&:hover': { bgcolor: '#003f66' } }}
          >
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}