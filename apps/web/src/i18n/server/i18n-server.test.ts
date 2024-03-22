import { I18n } from '@lingui/core';
import { getI18nServer, getI18nServerData } from './i18n-server';
import { loadCatalog } from './load-catalog';
import {
  getI18nContextInternal,
  setI18nContextInternal,
} from './i18n-server-context-internal';

jest.mock('./load-catalog');
jest.mock('./i18n-server-context-internal');
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  cache: jest.fn((fn) => fn),
}));

describe('getI18nServer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should setup and return an I18n instance for a locale', async () => {
    const mockCatalog = { hello: 'Hello' };

    (loadCatalog as jest.Mock).mockResolvedValue(mockCatalog);
    (getI18nContextInternal as jest.Mock).mockReturnValue(undefined);

    const i18n = await getI18nServer('en-US');

    expect(loadCatalog).toHaveBeenCalledWith('en-US');
    expect(setI18nContextInternal).toHaveBeenCalledWith(i18n);
    expect(i18n.messages).toEqual(mockCatalog);
  });

  it('should not set I18n context if it already exists', async () => {
    const existingI18n = new I18n({});
    (getI18nContextInternal as jest.Mock).mockReturnValue(existingI18n);

    await getI18nServer('en-US');

    expect(setI18nContextInternal).not.toHaveBeenCalled();
  });

  it('should handle loadCatalog failure gracefully', async () => {
    (loadCatalog as jest.Mock).mockRejectedValue(
      new Error('Failed to load catalog')
    );

    await expect(getI18nServer('en-US')).rejects.toThrow(
      'Failed to load catalog'
    );
  });
});

describe('getI18nServerData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should extract data from an I18n instance', () => {
    const mockI18n = new I18n({
      locale: 'en-US',
      messages: {
        'en-US': { hello: 'Hello' },
      },
    });

    const data = getI18nServerData(mockI18n);

    expect(data).toEqual({
      locale: 'en-US',
      messages: { 'en-US': { hello: 'Hello' } },
    });
  });

  it('should handle empty messages correctly', () => {
    const mockI18n = new I18n({
      locale: 'en-US',
      messages: {},
    });

    const data = getI18nServerData(mockI18n);

    expect(data).toEqual({
      locale: 'en-US',
      messages: {
        'en-US': {},
      },
    });
  });

  it('should return only the current locale messages', () => {
    const mockI18n = new I18n({
      locale: 'en-US',
      messages: {
        'en-US': { hello: 'Hello' },
        'fr-FR': { hello: 'Bonjour' },
      },
    });

    const data = getI18nServerData(mockI18n);

    expect(data).toEqual({
      locale: 'en-US',
      messages: { 'en-US': { hello: 'Hello' } },
    });
  });
});
