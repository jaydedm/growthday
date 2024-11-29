import { MouseEvent } from 'react';
import { Trans } from '@lingui/macro';
import Link, { LinkProps } from '@mui/material/Link';
import { useCounter, useInterval } from 'usehooks-ts';

export type ResendOtpButtonProps = Omit<LinkProps, 'onClick'> & {
  disabled?: boolean;
  onResend: () => Promise<void>;
  cooldownTime?: number;
};

export function ResendOtpButton({
  disabled,
  onResend,
  cooldownTime = 60,
  ...props
}: ResendOtpButtonProps) {
  const { count, setCount } = useCounter(cooldownTime);
  const isDisabled = disabled || count > 0;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  useInterval(
    () => {
      if (count > 0) {
        setCount(count - 1);
      }
    },
    isDisabled ? 1000 : null
  );

  const handleResendClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    if (isDisabled) return;

    try {
      setCount(cooldownTime);

      analytics.track('Click', {
        element_id: 'resend-otp-button',
        type: 'BUTTON',
        parent_id: 'invite-page'
      });

      await onResend();
    } catch (error) {
      setCount(0);

      console.error('Failed to resend OTP:', error);
    }
  };

  const formattedCount = formatTime(count);

  return (
    <Link
      component="button"
      variant="body2"
      underline={isDisabled ? 'none' : 'always'}
      color={isDisabled ? 'text.disabled' : 'text.secondary'}
      onClick={handleResendClick}
      disabled={isDisabled}
      sx={{
        alignSelf: 'flex-start',
        cursor: isDisabled ? 'not-allowed' : 'pointer'
      }}
      {...props}
    >
      {isDisabled ? (
        <Trans id="invite.resend-code-disabled">
          Resend Code in {formattedCount}
        </Trans>
      ) : (
        <Trans id="invite.resend-code">Resend Code</Trans>
      )}
    </Link>
  );
}
