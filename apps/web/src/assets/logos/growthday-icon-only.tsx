import { SvgIcon, SvgIconProps, useTheme } from '@mui/material';

export function GrowthDayIconOnlyLogo(props: SvgIconProps) {
  const theme = useTheme();
  const color = theme.palette.secondary.main;

  return (
    <SvgIcon
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      sx={{
        height: 100,
        width: 100,
      }}
      {...props}
    >
      <rect width={100} height={100} fill={color} rx={16} />
      <path
        fill="#fff"
        d="M24.24 62.28h-4.413v4.359h4.413v-4.36ZM79.317 62.28H29.62v4.359h49.697v-4.36ZM24.18 71.374h-4.413v4.359h4.414v-4.36ZM79.252 71.374H29.555v4.359h49.697v-4.36ZM69.64 52.875a19.881 19.881 0 0 0-1.347-6.055l10.006-5.797-2.249-3.79-9.793 5.723a20.006 20.006 0 0 0-4.577-4.824l5.8-9.618-3.759-2.253-5.805 9.627a19.94 19.94 0 0 0-6.39-1.71V23.256h-4.379v10.971c-2.184.26-4.31.88-6.29 1.834l-5.945-9.82-3.754 2.259 5.944 9.884a20.047 20.047 0 0 0-4.255 4.586l-9.729-5.683-2.224 3.79 9.942 5.758a19.884 19.884 0 0 0-1.333 6.04h-9.679v4.354h59.49v-4.354H69.64Zm-5.013 0H34.412a.322.322 0 0 1 0-.1 15.096 15.096 0 0 1 8.703-12.997 15.167 15.167 0 0 1 20.032 7.053 15.032 15.032 0 0 1 1.515 5.945.32.32 0 0 1-.035.099Z"
      />
    </SvgIcon>
  );
}
