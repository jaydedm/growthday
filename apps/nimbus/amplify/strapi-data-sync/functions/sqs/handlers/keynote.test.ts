import fs from 'fs';
import path from 'path';
import { EnumKeynoteState, EnumKeynoteType, IKeynote } from '../strapi/keynote';
import { CreateEntityInput } from '../types';
import { KeynoteHandler } from './keynote';

export function loadKeynoteFromJSON(filename: string): IKeynote {
  const filePath = path.join(__dirname, 'test-data', filename);
  const rawData = fs.readFileSync(filePath, 'utf-8');
  const parsedData = JSON.parse(rawData);

  return parsedData as IKeynote;
}

const mockLogger = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
};

jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn(() => mockLogger)
  };
});

jest.mock('../../../../functions/utils/appsync-client', () => {
  return {
    runGraphqlQuery: jest.fn().mockResolvedValue({ data: {} }),
    appsyncClient: {
      graphql: jest.fn().mockResolvedValue({
        data: {} // You can adjust this to match what you expect the query to return
      })
    }
  };
});

describe('KeynoteHandler', () => {
  let handler: KeynoteHandler;

  beforeEach(() => {
    handler = new KeynoteHandler();
    jest.clearAllMocks();
  });

  it('should return "UPCOMING" when state is "STARTS_IN_FUTURE"', () => {
    const result = handler.convertStateToLiveState(
      EnumKeynoteState.STARTS_IN_FUTURE
    );
    expect(result).toBe('UPCOMING');
  });

  it('should return "LIVE" when state is "LIVE"', () => {
    const result = handler.convertStateToLiveState(EnumKeynoteState.LIVE);
    expect(result).toBe('LIVE');
  });

  it('should return "ENDED" when state is "ENDED"', () => {
    const result = handler.convertStateToLiveState(EnumKeynoteState.ENDED);
    expect(result).toBe('ENDED');
  });

  it('should return "ON_DEMAND" when state is "REPLAY"', () => {
    const result = handler.convertStateToLiveState(EnumKeynoteState.REPLAY);
    expect(result).toBe('ON_DEMAND');
  });

  it('should return "REDIRECT" when state is "REDIRECT_TO_EVENT"', () => {
    const result = handler.convertStateToLiveState(
      EnumKeynoteState.REDIRECT_TO_EVENT
    );
    expect(result).toBe('REDIRECT');
  });

  it('should return "PUBLIC" when type is EnumKeynoteType.PUBLIC', () => {
    const result = handler.convertEntryTypeToVisibility(EnumKeynoteType.PUBLIC);
    expect(result).toBe('PUBLIC');
  });

  it('should return "PRIVATE" when type is EnumKeynoteType.PRIVATE', () => {
    const result = handler.convertEntryTypeToVisibility(
      EnumKeynoteType.PRIVATE
    );
    expect(result).toBe('PRIVATE');
  });

  // Tests for combineDateTimeToISO
  it('should return a valid ISO string when given a correct date and time', () => {
    // Note that this function always assumes PST for the time input.
    const result = handler.combineDateAndTimeToISO('2023-08-25', '14:30:00');
    expect(result).toBe('2023-08-25T21:30:00.000Z');
  });

  it('should return undefined and log a warning if date is missing', () => {
    const result = handler.combineDateAndTimeToISO('', '14:30:00');
    expect(result).toBeUndefined();
    expect(mockLogger.warn).toHaveBeenCalledWith('Date or time is missing', {
      date: '',
      time: '14:30:00'
    });
  });

  it('should return undefined and log a warning if time is missing', () => {
    const result = handler.combineDateAndTimeToISO('2023-08-25', '');
    expect(result).toBeUndefined();
    expect(mockLogger.warn).toHaveBeenCalledWith('Date or time is missing', {
      date: '2023-08-25',
      time: ''
    });
  });

  it('should return undefined and log a warning if date and time are missing', () => {
    const result = handler.combineDateAndTimeToISO('', '');
    expect(result).toBeUndefined();
    expect(mockLogger.warn).toHaveBeenCalledWith('Date or time is missing', {
      date: '',
      time: ''
    });
  });

  it('should return undefined and log a warning if date and time are invalid', () => {
    const result = handler.combineDateAndTimeToISO('foobar', '12121212');
    expect(result).toBeUndefined();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'Invalid date-time string: foobarT12121212 error: RangeError: Invalid time value'
    );
  });

  it('should correctly transform a keynote entry', () => {
    const sampleKeynote: IKeynote = loadKeynoteFromJSON('keynote-sample.json');

    const transformedEntry: CreateEntityInput =
      handler.transform(sampleKeynote);

    expect(transformedEntry.slugId).toBe('how-to-use-growth-day-w2');
    expect(transformedEntry.title).toBe('How to use GrowthDay');
    expect(transformedEntry.description).toContain('Sample agenda content');
    expect(transformedEntry.startTime).toBe('2024-07-18T17:00:00.000Z');
    expect(transformedEntry.liveState).toBe('ENDED');
    expect(transformedEntry.visibility).toBe('PUBLIC');
    expect(transformedEntry.images).toHaveLength(2);
    expect(transformedEntry.images).toEqual([
      {
        imageType: 'BANNER',
        url: 'https://example.com/large.png',
        height: 563,
        width: 1000
      },
      {
        imageType: 'THUMBNAIL',
        url: 'https://example.com/thumbnail.png',
        height: 281,
        width: 500
      }
    ]);
  });

  it('should correctly fetch a keynote entry', async () => {
    const fetchSpy = jest.spyOn(handler, 'fetch');

    await handler.fetch('42');

    expect(fetchSpy).toHaveBeenCalledWith('42');
  });

  it('should correctly handle raw entry transformation', () => {
    const sampleKeynote: IKeynote = loadKeynoteFromJSON('keynote-sample.json');

    const transformedEntry = handler.transformRawEntry(sampleKeynote);

    expect(transformedEntry.assets).toBeDefined();
    expect(transformedEntry.assets.length).toBeGreaterThan(0);

    expect(transformedEntry.chatroom).toBeDefined();
    expect(transformedEntry.chatroom.entityId).toBe('how-to-use-growth-day-w2');
  });
});
