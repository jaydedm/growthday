'use client';

import { SvgIconProps } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { amber } from '@mui/material/colors';
import SvgIcon from '@mui/material/SvgIcon';

export function GrowthCoinIcon({
  faded,
  ...props
}: SvgIconProps & { faded?: boolean }) {
  const { palette } = useTheme();
  const mainColor = faded ? palette.grey[400] : amber[500];
  const secondaryColor = faded ? palette.grey[300] : amber[400];
  const starColor = palette.common.white;

  const filterId1 = `filter0_i_${faded ? 'faded' : 'secondary'}`;
  const filterId2 = `filter1_d_${faded ? 'faded' : 'secondary'}`;
  const clipPathId = `clip0_${faded ? 'faded' : 'secondary'}`;

  return (
    <SvgIcon
      width="20"
      height="20"
      {...props}
      sx={[
        { fill: 'none' },
        ...(Array.isArray(props.sx) ? props.sx : [props.sx])
      ]}
      viewBox="0 0 20 20"
    >
      <defs>
        <filter
          id={filterId1}
          x="0"
          y="0"
          width="20"
          height="20"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="2.14286" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.28 0"
          />
          <feBlend mode="normal" in2="shape" result="effect1_innerShadow" />
        </filter>
        <filter
          id={filterId2}
          x="3.13121"
          y="3.51531"
          width="13.5444"
          height="12.1979"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="0.357143" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow"
            result="shape"
          />
        </filter>
        <clipPath id={clipPathId}>
          <rect
            width="12.1154"
            height="10.7692"
            fill="white"
            transform="translate(3.84549 4.22949)"
          />
        </clipPath>
      </defs>
      <g filter={`url(#${filterId1})`}>
        <circle cx="10" cy="10" r="10" fill={mainColor} />
      </g>
      <circle
        cx="10"
        cy="10"
        r="9.28571"
        stroke={starColor}
        strokeWidth="1.42857"
      />
      <circle
        cx="10"
        cy="10"
        r="9.28571"
        stroke={secondaryColor}
        strokeWidth="1.42857"
      />
      <g clipPath={`url(#${clipPathId})`} filter={`url(#${filterId2})`}>
        <path
          d="M9.29802 4.60427L7.92452 7.38912L4.85151 7.83713C4.29931 7.91707 4.07957 8.59646 4.47921 8.98558L6.70247 11.1520L6.17662 14.2124C6.08198 14.7657 6.66461 15.1800 7.15259 14.9212L9.90169 13.4762L12.6508 14.9212C13.1388 15.1779 13.7215 14.7657 13.6268 14.2124L13.1009 11.1520L15.3241 8.98558C15.7238 8.59646 15.5041 7.91707 14.9519 7.83713L11.8789 7.38912L10.5054 4.60427C10.2593 4.10787 9.54626 4.10157 9.29802 4.60427Z"
          fill={starColor}
        />
      </g>
    </SvgIcon>
  );
}
