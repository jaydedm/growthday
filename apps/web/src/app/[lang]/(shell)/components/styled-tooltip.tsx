'use client';

import Tooltip, { TooltipProps } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';

export const StyledTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .MuiTooltip-tooltip`]: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    color: theme.palette.common.white,
    fontSize: '1rem',
    border: `1px solid ${theme.palette.divider}`,
    padding: '8px 12px'
  },
  [`& .MuiTooltip-arrow`]: {
    color: 'rgba(0,0,0,0.8)'
  }
}));
