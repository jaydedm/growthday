'use client';

import { absoluteFill, centeredContent } from '@/utils/styles';
import CircularProgress, {
  circularProgressClasses,
  CircularProgressProps,
} from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

export type LoadingProps = CircularProgressProps & {
  fill?: boolean;
};

// reference: https://mui.com/material-ui/react-progress/#customization
export function Loading({ fill, ...props }: LoadingProps) {
  return (
    <Box sx={fill ? { ...absoluteFill, ...centeredContent } : {}}>
      <Box sx={{ position: 'relative' }}>
        <CircularProgress
          variant="determinate"
          sx={{
            color: (theme) =>
              theme.palette.grey[theme.palette.mode === 'light' ? 400 : 800],
          }}
          size={40}
          thickness={4}
          {...props}
          value={100}
        />
        <CircularProgress
          variant="indeterminate"
          disableShrink
          sx={{
            animationDuration: '550ms',
            position: 'absolute',
            left: 0,
            [`& .${circularProgressClasses.circle}`]: {
              strokeLinecap: 'round',
            },
          }}
          size={40}
          thickness={4}
          {...props}
        />
      </Box>
    </Box>
  );
}
