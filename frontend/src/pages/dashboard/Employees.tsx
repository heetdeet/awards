// src/pages/dashboard/Employees.tsx
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import EmployeesTable from '../../components/EmployeesTable';

export default function Employees() {
  return (
    <Box sx={{ p: 2 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" fontWeight="bold" color="#005587" gutterBottom>
          👥 Сотрудники
        </Typography>

        <EmployeesTable />
      </motion.div>
    </Box>
  );
}