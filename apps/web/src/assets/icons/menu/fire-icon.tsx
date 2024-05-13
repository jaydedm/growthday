'use client';

import { SvgIcon, SvgIconProps, useTheme } from '@mui/material';

export function FireIcon({ children, ...props }: SvgIconProps) {
  const { palette } = useTheme();
  return (
    <SvgIcon
      {...props}
      sx={{ width: 26, height: 32, ...props.sx }}
      viewBox="0 0 26 32"
      fill="none"
    >
      <path
        d="M21.8309 10.2449C21.6178 10.0378 21.3187 9.94366 21.0261 9.99179C20.7329 10.0397 20.4797 10.2238 20.3437 10.4879C19.876 11.3966 19.2819 12.2317 18.5829 12.9699C18.6525 12.4366 18.6876 11.9002 18.6876 11.3623C18.6876 10.3302 18.5493 9.26816 18.2764 8.20523C17.379 4.71391 15.0259 1.76135 11.8205 0.104664C11.5415 -0.039524 11.209 -0.0344615 10.9344 0.118164C10.6599 0.270851 10.48 0.550788 10.4554 0.863913C10.2055 4.03666 8.5713 6.92316 5.96923 8.78516C5.9348 8.80998 5.90061 8.8351 5.86642 8.8601C5.79561 8.91191 5.72886 8.96091 5.66648 9.00204C5.65673 9.00854 5.64705 9.01516 5.63755 9.02198C4.00105 10.1937 2.65073 11.7555 1.73242 13.5392C0.799297 15.3535 0.326172 17.3005 0.326172 19.3258C0.326172 20.3575 0.464484 21.4196 0.737297 22.4827C2.17698 28.0863 7.21974 31.9999 13.0004 31.9999C19.9885 31.9999 25.6738 26.3143 25.6738 19.3258C25.6738 15.8795 24.309 12.6545 21.8309 10.2449Z"
        fill="url(#paint0_linear_10217_30300)"
      />
      <text
        x="50%"
        y="100%"
        dy="-6px"
        textAnchor="middle"
        fontSize={14}
        fontWeight={600}
        color={palette.secondary.contrastText}
      >
        {children}
      </text>

      <defs>
        <linearGradient
          id="paint0_linear_10217_30300"
          x1="8.42885"
          y1="6.85714"
          x2="18.7146"
          y2="29.7143"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={palette.secondary.light} />
          <stop offset="1" stopColor={palette.secondary.main} />
        </linearGradient>
      </defs>
    </SvgIcon>
  );
}
