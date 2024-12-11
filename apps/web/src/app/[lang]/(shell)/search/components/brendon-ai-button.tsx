import brendonAI from '@/assets/icons/brendon-ai.webp';
import { i18n } from '@lingui/core';
import IconButton from '@mui/material/IconButton';
import Image from 'next/legacy/image';
import { useRouter } from '@/hooks/use-router';

type BrendonAIButtonProps = {
  parent_id: string;
  visible: boolean;
};

export function BrendonAIButton({ parent_id, visible }: BrendonAIButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    analytics.track('Click', {
      element_id: 'brendon-ai-button',
      parent_id: parent_id,
      type: 'BUTTON'
    });
  };

  return (
    <IconButton
      data-testid="nav-brendon-ai"
      id="brendon-ai-button"
      href="/ai/brendon"
      aria-label={i18n.t('common.brendonAI')}
      onClick={handleClick}
      sx={{
        p: 0.5,
        borderRadius: 1.5,
        display: {
          xs: visible ? 'flex' : 'none',
          sm: 'flex'
        }
      }}
    >
      <Image
        src={brendonAI}
        width={40}
        height={40}
        alt={i18n.t('common.brendonAI')}
      />
    </IconButton>
  );
}
