// src/pages/dashboard/Awards.tsx
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import AwardsAndIncentives from '../../components/AwardsAndIncentives';
export default function Awards() {
  return (
    <Box sx={{ p: 2 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" fontWeight="bold" color="#005587" gutterBottom>
          🏆 Награды и поощрения
        </Typography>

        <AwardsAndIncentives />
      </motion.div>
    </Box>
  );
}