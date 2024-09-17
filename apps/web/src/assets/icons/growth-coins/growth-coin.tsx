import { SvgIconProps } from '@mui/material';
import SvgIcon from '@mui/material/SvgIcon';

export function GrowthCoinIcon(props: SvgIconProps) {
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
      <g clipPath="url(#clip0_4065_2458)">
        <g filter="url(#filter0_i_4065_2458)">
          <circle cx="10" cy="10" r="10" fill="#FFC700" />
        </g>
        <circle cx="10" cy="10" r="8.75" stroke="#FFD43A" strokeWidth="2.5" />
        <g clipPath="url(#clip1_4065_2458)" filter="url(#filter1_d_4065_2458)">
          <path
            d="M9.30019 4.60532L7.92669 7.39017L4.85368 7.83819C4.30259 7.91812 4.08174 8.59751 4.48138 8.98663L6.70464 11.1531L6.1788 14.2135C6.08414 14.7667 6.66678 15.181 7.15476 14.9223L9.90386 13.4773L12.653 14.9223C13.1409 15.1789 13.7236 14.7667 13.6289 14.2135L13.1031 11.1531L15.3263 8.98663C15.726 8.59751 15.5051 7.91812 14.954 7.83819L11.881 7.39017L10.5075 4.60532C10.2614 4.10892 9.54839 4.10261 9.30019 4.60532Z"
            fill="white"
          />
        </g>
      </g>
      <defs>
        <filter
          id="filter0_i_4065_2458"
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
          <feGaussianBlur stdDeviation="3.75" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.28 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_4065_2458"
          />
        </filter>
        <filter
          id="filter1_d_4065_2458"
          x="2.59521"
          y="2.98096"
          width="14.6155"
          height="13.2692"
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
          <feGaussianBlur stdDeviation="0.625" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_4065_2458"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_4065_2458"
            result="shape"
          />
        </filter>
        <clipPath id="clip0_4065_2458">
          <rect width="20" height="20" fill="white" />
        </clipPath>
        <clipPath id="clip1_4065_2458">
          <rect
            width="12.1154"
            height="10.7692"
            fill="white"
            transform="translate(3.84521 4.23096)"
          />
        </clipPath>
      </defs>
    </SvgIcon>
  );
}
