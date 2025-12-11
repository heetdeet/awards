// src/components/AwardsAndIncentives.tsx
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
  Select,
  Input,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { motion } from 'framer-motion';
import { Autocomplete } from '@mui/material';
import api from '../api';

interface Award {
  id: number;
  employee_id: number;
  employee_name: string;
  award_type_id: number;
  award_type_name: string;
  award_date: string;
  basis: string;
  description?: string;
  document_path?: string;
  status: string;
}

interface Incentive {
  id: number;
  employee_id: number;
  employee_name: string;
  incentive_type_id: number;
  incentive_type_name: string;
  incentive_date: string;
  amount?: number;
  description?: string;
  document_path?: string;
}

interface Type {
  id: number;
  name: string;
  category_name?: string;
}

interface Employee {
  id: number;
  last_name: string;
  first_name: string;
  middle_name?: string;
}

export default function AwardsAndIncentives() {
  const [tabValue, setTabValue] = useState(0);
  const [awards, setAwards] = useState<Award[]>([]);
  const [incentives, setIncentives] = useState<Incentive[]>([]);
  const [awardTypes, setAwardTypes] = useState<Type[]>([]);
  const [incentiveTypes, setIncentiveTypes] = useState<Type[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [formType, setFormType] = useState<'award' | 'incentive'>('award');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    id: 0,
    employee_id: '',
    type_id: '',
    date: '',
    basis: '',
    amount: '',
    description: '',
    status: 'active',
    document_path: ''
  });

  const BACKEND_URL = 'http://localhost:5000'; // Базовый URL бэкенда для файлов

  const loadData = async () => {
    try {
      const [awRes, incRes, atRes, itRes, empRes] = await Promise.all([
        api.get('/awards'),
        api.get('/incentives'),
        api.get('/awards/types'),
        api.get('/incentives/types'),
        api.get('/employees')
      ]);
      setAwards(awRes.data);
      setIncentives(incRes.data);
      setAwardTypes(atRes.data);
      setIncentiveTypes(itRes.data);
      setEmployees(empRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenForm = (type: 'award' | 'incentive', item?: Award | Incentive) => {
    const now = new Date().toISOString().split('T')[0];
    setFormType(type);
    setSelectedFile(null);
    setFormData({
      id: item?.id || 0,
      employee_id: item?.employee_id.toString() || '',
      type_id: item ? (type === 'award' ? (item as Award).award_type_id.toString() : (item as Incentive).incentive_type_id.toString()) : '',
      date: item ? (type === 'award' ? (item as Award).award_date.split('T')[0] : (item as Incentive).incentive_date.split('T')[0]) : now,
      basis: (item as Award)?.basis || '',
      amount: (item as Incentive)?.amount?.toString() || '',
      description: item?.description || '',
      status: (item as Award)?.status || 'active',
      document_path: item?.document_path || ''
    });
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
    setError(null);
    setSuccess(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    try {
      const form = new FormData();
      form.append('employee_id', formData.employee_id);
      form.append(formType === 'award' ? 'award_type_id' : 'incentive_type_id', formData.type_id);
      form.append(formType === 'award' ? 'award_date' : 'incentive_date', formData.date);
      if (formType === 'award') {
        form.append('basis', formData.basis);
        form.append('status', formData.status);
      } else {
        form.append('amount', formData.amount);
      }
      form.append('description', formData.description);
      if (selectedFile) {
        form.append('document', selectedFile);
      } else if (formData.document_path) {
        form.append('document_path', formData.document_path);
      }

      const endpoint = formType === 'award' ? '/awards' : '/incentives';
      const method = formData.id ? 'put' : 'post';
      const url = formData.id ? `${endpoint}/${formData.id}` : `${endpoint}/register`;

      await api({
        method,
        url,
        data: form,
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccess('✅ Успешно');
      handleCloseForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (type: 'award' | 'incentive', id: number) => {
    if (!window.confirm('Удалить?')) return;
    try {
      const endpoint = type === 'award' ? '/awards' : '/incentives';
      await api.delete(`${endpoint}/${id}`);
      setSuccess('✅ Удалено');
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка удаления');
    }
  };

  const awardColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'employee_name',
      headerName: 'Сотрудник',
      width: 220,
      valueGetter: (value, row) => row?.employee_name || '—'
    },
    { field: 'award_type_name', headerName: 'Тип', width: 180 },
    {
      field: 'award_date',
      headerName: 'Дата',
      width: 140,
      valueGetter: (value, row) => row?.award_date ? new Date(row.award_date).toLocaleDateString('ru-RU') : '—'
    },
    { field: 'basis', headerName: 'Основание', width: 200 },
    { field: 'description', headerName: 'Описание', width: 200 },
    {
        field: 'status',
        headerName: 'Статус',
        width: 120,
        valueGetter: (value, row) => {
            const statusMap: Record<string, string> = {
            'active': 'Активно',
            'archived': 'Архивировано'
            };
        return statusMap[value] || value;
        }
    },
    {
      field: 'document_path',
      headerName: 'Документ',
      width: 150,
      renderCell: (params) => {
        const docPath = params.row?.document_path;
        if (!docPath) return '—';
        const fullUrl = `${BACKEND_URL}${docPath}`;
        return (
          <a href={fullUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#1976d2' }}>
            Открыть PDF
          </a>
        );
      }
    },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 160,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => handleOpenForm('award', params.row)}>📝</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => handleDelete('award', params.row.id)}>🗑️</Button>
        </Box>
      )
    }
  ];

  const incentiveColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'employee_name',
      headerName: 'Сотрудник',
      width: 220,
      valueGetter: (value, row) => row?.employee_name || '—'
    },
    { field: 'incentive_type_name', headerName: 'Тип', width: 180 },
    {
      field: 'incentive_date',
      headerName: 'Дата',
      width: 140,
      valueGetter: (value, row) => row?.incentive_date ? new Date(row.incentive_date).toLocaleDateString('ru-RU') : '—'
    },
    { field: 'amount', headerName: 'Сумма', width: 120 },
    { field: 'description', headerName: 'Описание', width: 200 },
    {
      field: 'document_path',
      headerName: 'Документ',
      width: 150,
      renderCell: (params) => {
        const docPath = params.row?.document_path;
        if (!docPath) return '—';
        const fullUrl = `${BACKEND_URL}${docPath}`;
        return (
          <a href={fullUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#1976d2' }}>
            Открыть PDF
          </a>
        );
      }
    },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 160,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => handleOpenForm('incentive', params.row)}>📝</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => handleDelete('incentive', params.row.id)}>🗑️</Button>
        </Box>
      )
    }
  ];

  return (
    <Paper sx={{ p: 3, mt: 2, borderRadius: 2 }}>

      <Box sx={{ mb: 2 }}>
        <ToggleButtonGroup
          value={tabValue}
          exclusive
          onChange={(e, newValue) => { if (newValue !== null) setTabValue(newValue); }}
          aria-label="Выбор типа"
          color="primary"
        >
          <ToggleButton value={0}>Награды</ToggleButton>
          <ToggleButton value={1}>Поощрения</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {error && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} sx={{ mb: 2 }}><Alert severity="error">{error}</Alert></motion.div>}
      {success && <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} sx={{ mb: 2 }}><Alert severity="success">{success}</Alert></motion.div>}

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          onClick={() => handleOpenForm(tabValue === 0 ? 'award' : 'incentive')}
          sx={{ bgcolor: '#005587', '&:hover': { bgcolor: '#003f66' } }}
        >
          ➕ Добавить {tabValue === 0 ? 'награду' : 'поощрение'}
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={tabValue === 0 ? awards : incentives}
          columns={tabValue === 0 ? awardColumns : incentiveColumns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick
          slots={{ toolbar: GridToolbar }}
          slotProps={{ toolbar: { showQuickFilter: true } }}
        />
      </Box>

      <Dialog open={openForm} onClose={handleCloseForm} maxWidth="sm" fullWidth>
        <DialogTitle>
          {formData.id ? 'Редактировать' : 'Добавить'} {formType === 'award' ? 'награду' : 'поощрение'}
        </DialogTitle>
        <DialogContent>
            <Autocomplete
            options={employees}
            getOptionLabel={(option) => 
                `${option.last_name} ${option.first_name} ${option.middle_name || ''}`.trim()
            }
            value={employees.find(e => e.id.toString() === formData.employee_id) || null}
            onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, employee_id: newValue?.id?.toString() || '' }));
            }}
            renderInput={(params) => (
                <TextField
                {...params}
                label="Сотрудник *"
                margin="dense"
                required
                />
            )}
            fullWidth
            />

            <Autocomplete
            options={formType === 'award' ? awardTypes : incentiveTypes}
            getOptionLabel={(option) => `${option.name} (${option.category_name || 'нет категории'})`}
            value={(formType === 'award' ? awardTypes : incentiveTypes)
                .find(t => t.id.toString() === formData.type_id) || null}
            onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, type_id: newValue?.id?.toString() || '' }));
            }}
            renderInput={(params) => (
                <TextField
                {...params}
                label="Тип *"
                margin="dense"
                required
                />
            )}
            fullWidth
            />
          <TextField
            name="date"
            label="Дата *"
            type="date"
            fullWidth
            margin="dense"
            value={formData.date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            required
          />
          {formType === 'award' ? (
            <TextField
              name="basis"
              label="Основание *"
              fullWidth
              margin="dense"
              value={formData.basis}
              onChange={handleChange}
              required
            />
          ) : (
            <TextField
              name="amount"
              label="Сумма"
              type="number"
              fullWidth
              margin="dense"
              value={formData.amount}
              onChange={handleChange}
            />
          )}
          <TextField
            name="description"
            label="Описание"
            fullWidth
            margin="dense"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={3}
          />
          {formType === 'award' && (
            <FormControl fullWidth margin="dense">
              <InputLabel>Статус</InputLabel>
              <Select
                name="status"
                value={formData.status}
                onChange={handleChange}
                label="Статус"
              >
                <MenuItem value="active">Активно</MenuItem>
                <MenuItem value="archived">Архивировано</MenuItem>
              </Select>
            </FormControl>
          )}
          <Input
            type="file"
            inputProps={{ accept: 'application/pdf' }}
            onChange={handleFileChange}
            fullWidth
            sx={{ mt: 2 }}
          />
          {formData.document_path && !selectedFile && (
            <Typography variant="caption" color="textSecondary">
              Текущий документ: {formData.document_path}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm}>Отмена</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ bgcolor: '#005587', '&:hover': { bgcolor: '#003f66' } }}>
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}