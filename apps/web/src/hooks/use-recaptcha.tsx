import { useCallback, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useCurrentLocale } from '@/i18n';

const googleRecaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? '';
const isRecaptchaEnabled = !!googleRecaptchaSiteKey;

export function useRecaptcha() {
  const [isRecaptchaLoaded, setIsRecaptchaLoaded] = useState(false);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const recaptchaPromiseRef = useRef<{
    resolve: (token: string) => void;
    reject: (reason?: any) => void;
  }>();
  const locale = useCurrentLocale();

  const onChange = useCallback((token: string | null) => {
    if (token) {
      recaptchaPromiseRef.current?.resolve(token);
    } else {
      recaptchaPromiseRef.current?.reject(new Error('CAPTCHA_MISSING_ERROR'));
    }
    recaptchaRef.current?.reset();
  }, []);

  const executeRecaptcha = useCallback(() => {
    return new Promise<string>((resolve, reject) => {
      if (!isRecaptchaEnabled) {
        resolve('');
        return;
      }
      if (!recaptchaRef.current) {
        reject(new Error('CAPTCHA_MISSING_ERROR'));
        return;
      }

      recaptchaPromiseRef.current = { resolve, reject };
      recaptchaRef.current.execute();
    });
  }, []);

  const recaptchaElement = isRecaptchaEnabled ? (
    <ReCAPTCHA
      hl={locale}
      ref={recaptchaRef}
      size="invisible"
      asyncScriptOnLoad={() => setIsRecaptchaLoaded(true)}
      onChange={onChange}
      sitekey={googleRecaptchaSiteKey}
      style={{ visibility: 'hidden' }}
    />
  ) : null;

  return {
    isRecaptchaLoaded,
    recaptchaRef,
    recaptchaElement,
    executeRecaptcha,
    isRecaptchaEnabled,
  };
}
