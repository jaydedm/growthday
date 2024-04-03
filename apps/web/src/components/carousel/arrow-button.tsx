import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import IconButton, { IconButtonProps } from '@mui/material/IconButton';

export type ArrowButtonProps = IconButtonProps & {
  navigation: 'next' | 'prev';
  infinite?: boolean;
  currentSlide?: number;
  slideCount?: number;
};

export function ArrowButton({
  currentSlide,
  slideCount,
  infinite,
  navigation,
  ...props
}: ArrowButtonProps) {
  const Icon = navigation === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <IconButton
      size="small"
      color="primary"
      {...props}
      sx={{
        display: 'inline-flex !important',
        position: 'absolute',
        top: -48,
        right: navigation === 'prev' ? 48 : 8,
        ...props.sx,
      }}
      disabled={!props.onClick}
    >
      <Icon />
    </IconButton>
  );
}
