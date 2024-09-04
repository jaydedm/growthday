import { setBrazeUserAttributes } from './set-user-attributes';
import { getFirstAndLastName } from '@/utils/get-first-and-last-name';
import type BrazeType from '@braze/web-sdk';

jest.mock('@/utils/get-first-and-last-name', () => ({
  getFirstAndLastName: jest.fn(() => ({ firstName: 'John', lastName: 'Doe' }))
}));

describe('setBrazeUserAttributes', () => {
  let mockBrazeUser: any;

  beforeEach(() => {
    mockBrazeUser = {
      setEmail: jest.fn(),
      setFirstName: jest.fn(),
      setLastName: jest.fn(),
      setPhoneNumber: jest.fn()
    };

    // Mock window.braze with getUser method
    window.braze = {
      getUser: jest.fn(() => mockBrazeUser)
    } as unknown as typeof BrazeType;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should set email attribute when provided', () => {
    setBrazeUserAttributes({ email: 'test@example.com' });

    expect(mockBrazeUser.setEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('should split and set first and last name when name attribute is provided', () => {
    setBrazeUserAttributes({ name: 'John Doe' });

    expect(getFirstAndLastName).toHaveBeenCalledWith('John Doe');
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
      name: 'John Doe',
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
