import { useLingui } from '@lingui/react';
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
  const { i18n } = useLingui();
  const Icon = navigation === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <IconButton
      size="small"
      color="primary"
      aria-label={
        navigation === 'prev'
          ? i18n.t('common.previous')
          : i18n.t('common.next')
      }
      {...props}
      sx={{
        display: 'inline-flex !important',
        position: 'absolute',
        top: -48,
        right: navigation === 'prev' ? 48 : 8,
        ...props.sx
      }}
      disabled={!props.onClick}
    >
      <Icon />
    </IconButton>
  );
}
