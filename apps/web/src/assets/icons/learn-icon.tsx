import { SvgIcon, SvgIconProps } from '@mui/material';

export function LearnIcon(props: SvgIconProps) {
  return (
    <SvgIcon
      {...props}
      sx={{ width: 24, height: 24, ...props.sx }}
      viewBox="0 0 24 24"
      fill="none"
    >
      <g>
        <path id="Ellipse 308 (Stroke)" fill-rule="evenodd" clip-rule="evenodd" d="M12 3.625C7.37462 3.625 3.625 7.37462 3.625 12C3.625 16.6254 7.37462 20.375 12 20.375C16.6254 20.375 20.375 16.6254 20.375 12C20.375 7.37462 16.6254 3.625 12 3.625ZM2.375 12C2.375 6.68426 6.68426 2.375 12 2.375C17.3157 2.375 21.625 6.68426 21.625 12C21.625 17.3157 17.3157 21.625 12 21.625C6.68426 21.625 2.375 17.3157 2.375 12Z" fill="#78828F" />
        <path id="Polygon 2 (Stroke)" fill-rule="evenodd" clip-rule="evenodd" d="M15.1363 11.0421C15.8497 11.4814 15.8497 12.5186 15.1363 12.9579L10.9648 15.5269C10.2153 15.9885 9.2499 15.4493 9.2499 14.569L9.2499 9.43104C9.2499 8.55076 10.2153 8.01152 10.9648 8.47312L15.1363 11.0421ZM14.308 12L10.4999 9.65482L10.4999 14.3452L14.308 12Z" fill="#78828F" />
      </g>
    </SvgIcon>
  );
}
