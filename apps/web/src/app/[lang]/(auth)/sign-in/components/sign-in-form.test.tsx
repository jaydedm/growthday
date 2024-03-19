import { render, fireEvent, getById, act, screen } from '@/jest/test-utils';
import SignInForm from './sign-in-form';

jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: () => null
    };
  },
  usePathname() {
    return '/sign-in';
  },
  useSearchParams() {
    return jest.fn().mockReturnValue({
      get: jest.fn()
    });
  }
}));

const striver = {
  email: 'striver@mailinator.com',
  password: 'Te$t1234'
}

describe('Sign In Form', () => {

  it('has an email input', async () => {
    const { container } = render(<SignInForm />);
    const emailInput = getById(container, 'Email-Input') as HTMLFormElement;
    act(() => {
      fireEvent.click(emailInput);
      fireEvent.change(emailInput, { target: { value: striver.email } });
    });
    expect(emailInput.value).toBe(striver.email);    
  });

  it('has a password input', async () => {
    const { container } = render(<SignInForm />);
    const passwordInput = getById(container, 'Password-Input') as HTMLFormElement;
    act(() => {
      fireEvent.click(passwordInput);
      fireEvent.change(passwordInput, { target: { value: striver.password } });
    });
    expect(passwordInput.value).toBe(striver.password);    
  });

  it('has password visibility toggle', async () => {
    const { container } = render(<SignInForm />);
    const passwordInput = getById(container, 'Password-Input') as HTMLFormElement;
    act(() => {
      fireEvent.change(passwordInput, { target: { value: striver.password } });
    });
    expect(getById(container, 'visibility-off-icon')).toBeVisible();
    act(() => {
      fireEvent.click(getById(container, 'visibility-off-icon')!);
    });
    expect(screen.getByDisplayValue(striver.password)).toBeVisible();
    expect(getById(container, 'visibility-icon')).toBeVisible();
  });

  it('has a sign in button', async () => {
    const { container } = render(<SignInForm />);
    const signInButton = getById(container, 'Sign-In-Button');
    await act(async () => {
      await fireEvent.click(signInButton!);
    });
    expect(signInButton).toBeInTheDocument();
  });

  it('has a google sign in button', async () => {
    const { container } = render(<SignInForm />);
    const googleSignInButton = getById(container, 'Google-Sign-In-Button');
    await act(async () => {
      await fireEvent.click(googleSignInButton!);
    });
    expect(googleSignInButton).toBeInTheDocument();
  });

  it('has a facebook sign in button', async () => {
    const { container } = render(<SignInForm />);
    const facebookSignInButton = getById(container, 'Facebook-Sign-In-Button');
    await act(async () => {
      await fireEvent.click(facebookSignInButton!);
    });
    expect(facebookSignInButton).toBeInTheDocument();
  });

});
