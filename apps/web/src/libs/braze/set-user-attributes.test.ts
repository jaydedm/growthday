import type { User } from '@/types';
import {
  setBrazeUserAttributes,
  setBrazeUserAttributesFromSession
} from './set-user-attributes';
import type * as BrazeType from '@braze/web-sdk';

describe('Braze User Attributes', () => {
  let mockBrazeUser: BrazeType.User;

  beforeEach(() => {
    mockBrazeUser = {
      setEmail: jest.fn(),
      setFirstName: jest.fn(),
      setLastName: jest.fn(),
      setPhoneNumber: jest.fn()
    } as unknown as BrazeType.User;

    // Mock window.braze with getUser method
    window.braze = {
      getUser: jest.fn(() => mockBrazeUser)
    } as unknown as typeof BrazeType;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('setBrazeUserAttributes', () => {
    it('should set email attribute when provided', () => {
      setBrazeUserAttributes({ email: 'test@example.com' });

      expect(mockBrazeUser.setEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should split and set first and last name when name attribute is provided', () => {
      setBrazeUserAttributes({ firstName: 'John', lastName: 'Doe' });

      expect(mockBrazeUser.setFirstName).toHaveBeenCalledWith('John');
      expect(mockBrazeUser.setLastName).toHaveBeenCalledWith('Doe');
    });

    it('should set phone number attribute when provided', () => {
      setBrazeUserAttributes({ phoneNumber: '1234567890' });

      expect(mockBrazeUser.setPhoneNumber).toHaveBeenCalledWith('1234567890');
    });

    it('should handle multiple attributes at once', () => {
      setBrazeUserAttributes({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      });

      expect(mockBrazeUser.setEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockBrazeUser.setFirstName).toHaveBeenCalledWith('John');
      expect(mockBrazeUser.setLastName).toHaveBeenCalledWith('Doe');
      expect(mockBrazeUser.setPhoneNumber).toHaveBeenCalledWith('1234567890');
    });

    it('should not call any methods if attributes are empty', () => {
      setBrazeUserAttributes({});

      expect(mockBrazeUser.setEmail).not.toHaveBeenCalled();
      expect(mockBrazeUser.setFirstName).not.toHaveBeenCalled();
      expect(mockBrazeUser.setLastName).not.toHaveBeenCalled();
      expect(mockBrazeUser.setPhoneNumber).not.toHaveBeenCalled();
    });

    it('should not throw if braze is undefined', () => {
      delete window.braze;

      expect(() =>
        setBrazeUserAttributes({ email: 'test@example.com' })
      ).not.toThrow();
    });

    it('should not throw if getUser returns null', () => {
      window.braze!.getUser = jest.fn(() => undefined);

      expect(() =>
        setBrazeUserAttributes({ email: 'test@example.com' })
      ).not.toThrow();
    });
  });

  describe('setBrazeUserAttributesFromSession', () => {
    it('should update email if it differs from session user', () => {
      const sessionUser: Partial<User> = { email: 'old@example.com' };
      setBrazeUserAttributesFromSession(
        { email: 'new@example.com' },
        sessionUser
      );

      expect(mockBrazeUser.setEmail).toHaveBeenCalledWith('new@example.com');
    });

    it('should not update email if it is the same as session user', () => {
      const sessionUser: Partial<User> = { email: 'test@example.com' };
      setBrazeUserAttributesFromSession(
        { email: 'test@example.com' },
        sessionUser
      );

      expect(mockBrazeUser.setEmail).not.toHaveBeenCalled();
    });

    it('should update first and last name if they differ from session user', () => {
      const sessionUser: Partial<User> = {
        given_name: 'OldFirst',
        family_name: 'OldLast'
      };
      setBrazeUserAttributesFromSession(
        { given_name: 'NewFirst', family_name: 'NewLast' },
        sessionUser
      );

      expect(mockBrazeUser.setFirstName).toHaveBeenCalledWith('NewFirst');
      expect(mockBrazeUser.setLastName).toHaveBeenCalledWith('NewLast');
    });

    it('should not update first and last name if they are the same as session user', () => {
      const sessionUser: Partial<User> = {
        given_name: 'John',
        family_name: 'Doe'
      };
      setBrazeUserAttributesFromSession(
        { given_name: 'John', family_name: 'Doe' },
        sessionUser
      );

      expect(mockBrazeUser.setFirstName).not.toHaveBeenCalled();
      expect(mockBrazeUser.setLastName).not.toHaveBeenCalled();
    });

    it('should update phone number if it differs from session user', () => {
      const sessionUser: Partial<User> = { phone_number: '1234567890' };
      setBrazeUserAttributesFromSession(
        { phone_number: '0987654321' },
        sessionUser
      );

      expect(mockBrazeUser.setPhoneNumber).toHaveBeenCalledWith('0987654321');
    });

    it('should not update phone number if it is the same as session user', () => {
      const sessionUser: Partial<User> = { phone_number: '1234567890' };
      setBrazeUserAttributesFromSession(
        { phone_number: '1234567890' },
        sessionUser
      );

      expect(mockBrazeUser.setPhoneNumber).not.toHaveBeenCalled();
    });

    it('should not set any attributes if session user is undefined', () => {
      setBrazeUserAttributesFromSession({ email: 'test@example.com' }, null);

      expect(mockBrazeUser.setEmail).not.toHaveBeenCalled();
      expect(mockBrazeUser.setFirstName).not.toHaveBeenCalled();
      expect(mockBrazeUser.setLastName).not.toHaveBeenCalled();
      expect(mockBrazeUser.setPhoneNumber).not.toHaveBeenCalled();
    });

    it('should not throw if braze is undefined', () => {
      delete window.braze;

      expect(() =>
        setBrazeUserAttributesFromSession(
          { email: 'test@example.com' },
          { email: 'old@example.com' }
        )
      ).not.toThrow();
    });

    it('should not throw if getUser returns null', () => {
      window.braze!.getUser = jest.fn(() => undefined);

      expect(() =>
        setBrazeUserAttributesFromSession(
          { email: 'test@example.com' },
          { email: 'old@example.com' }
        )
      ).not.toThrow();
    });
  });
});
