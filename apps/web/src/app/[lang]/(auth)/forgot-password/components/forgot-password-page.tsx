'use client';

import { ConfirmResetPasswordForm } from './confirm-reset-password-form';
import { SendCodeForm } from './send-code-form';
import { useState } from 'react';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSetEmail = (email: string) => {
    setEmail(email);
    setShowConfirmPassword(true);
  };

  const handleReset = () => {
    setShowConfirmPassword(false);
  };

  return showConfirmPassword ? (
    <ConfirmResetPasswordForm email={email} onReset={handleReset} />
  ) : (
    <SendCodeForm email={email} onFinish={handleSetEmail} />
  );
}
