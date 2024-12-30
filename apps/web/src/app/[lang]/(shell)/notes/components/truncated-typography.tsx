'use client'
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { CSSProperties } from '@mui/material/styles/createMixins';

export const TruncatedTypography = styled(Typography)({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  width: '100%'
} as CSSProperties);