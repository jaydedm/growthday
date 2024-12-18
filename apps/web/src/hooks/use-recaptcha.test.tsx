import { act, render, renderHook } from '@testing-library/react';
import type { RefObject } from 'react';
import ReCAPTCHA, { ReCAPTCHAProps } from 'react-google-recaptcha';

import { useRecaptcha } from './use-recaptcha';

jest.mock('react-google-recaptcha', () => {
  const { forwardRef, useImperativeHandle } = require('react');
  return {
    __esModule: true,
    // eslint-disable-next-line react/display-name
    default: forwardRef(
      (
        { onChange, asyncScriptOnLoad, ...props }: ReCAPTCHAProps,
        ref: RefObject<ReCAPTCHA>
      ) => {
        useImperativeHandle(ref, () => ({
          execute() {
            onChange?.('test-token');
          },
          reset() {}
        }));
        return <div {...props}>Mock ReCAPTCHA</div>;
      }
    )
  };
});

jest.mock('@/i18n', () => ({
  useCurrentLocale: jest.fn().mockReturnValue('en')
}));

describe('useRecaptcha', () => {
  beforeAll(() => {
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = 'test-site-key';
  });

  afterAll(() => {
    delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    jest.clearAllMocks();
  });

  it('should execute Recaptcha when enabled and resolve with a token', async () => {
    const { result } = renderHook(() =>
      useRecaptcha({ analyticsParentId: 'Recaptcha Parent' })
    );

    render(result.current.recaptchaElement);

    let token;
    await act(async () => {
      token = await result.current.executeRecaptcha();
    });

    expect(token).toBe('test-token');
  });

  it('should return null for recaptchaElement when recaptcha is disabled', async () => {
    delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    const { result } = renderHook(() =>
      useRecaptcha({ analyticsParentId: 'Recaptcha Parent' })
    );
    expect(result.current.recaptchaElement).toBeNull();
  });

  it('should execute Recaptcha and resolve with an empty string when Recaptcha is disabled', async () => {
    delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    const { result } = renderHook(() =>
      useRecaptcha({ analyticsParentId: 'Recaptcha Parent' })
    );
    await expect(result.current.executeRecaptcha()).resolves.toEqual('');
  });
});
