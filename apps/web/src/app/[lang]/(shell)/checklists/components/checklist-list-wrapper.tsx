'use client';
import Paper from '@mui/material/Paper';
import { ChecklistList } from './checklist-list';

export function ChecklistListWrapper() {
  return (
    <Paper sx={{ mt: 2, borderRadius: 1, padding: '20px', minHeight: '210px' }}>
      <ChecklistList />
    </Paper>
  );
}
