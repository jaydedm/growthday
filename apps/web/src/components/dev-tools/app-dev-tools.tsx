'use client'

import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { SelectUserEntitlements } from './select-user-entitlements';

export function AppDevTools() {
  return (
    <Paper sx={{ p: 3, m: 3 }}>
      <Typography gutterBottom variant="h6" component="div">
        Developer Tools
      </Typography>
      <SelectUserEntitlements />
      <div id="chat-dev-tools"></div>
    </Paper>
  )
}