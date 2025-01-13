import { Logger } from '@aws-lambda-powertools/logger';
import { ObjectId } from 'mongodb';
import { v5 as uuidV5 } from 'uuid';
import { Schema } from '../../../data/resource';
import { UUID_NAMESPACE } from '../../../strapi-data-sync/functions/sqs/utils/uuid-namespace';
import { EncryptionUtil } from '../../utils/encryption-util';

/**
 * Represents a Mongo journal entry.
 */
export interface MongoJournal {
  _id: ObjectId;
  uuid: string;
  category: string;
  data: string;
  encrypted: boolean;
  prompt: Prompt;
  photosIds: Record<string, string>;
  readonly linked: boolean;
  readonly masterLink: boolean;
  createTimestamp: number;
  updateTimestamp?: number;
}

/**
 * Represents a prompt for a journal entry.
 */
interface Prompt {
  category: string;
  text: string;
}

type JournalType = Schema['JournalType'];
type JournalTypeLiteral =
  | 'MORNING_MINDSET'
  | 'EVENING_REVIEW'
  | 'GROWTH_PROMPT'
  | 'WEEKLY_REVIEW'
  | 'MONTHLY_REVIEW'
  | 'CUSTOM';

const getJournalType = (category: string): JournalTypeLiteral => {
  switch (category.toLowerCase()) {
    case '1':
      return 'MORNING_MINDSET';
    case '2':
      return 'EVENING_REVIEW';
    case '4':
      return 'WEEKLY_REVIEW';
    case '5':
      return 'GROWTH_PROMPT';
    case '6':
      return 'MONTHLY_REVIEW';
    default:
      return 'CUSTOM';
  }
};

export function sanitizeJsonString(jsonString: string): string {
  let sanitized = '';
  let insideString = false; // Tracks if we're inside a JSON value string
  let lastChar = '';

  for (let i = 0; i < jsonString.length; i++) {
    const char = jsonString[i];
    if (insideString) {
      // Handle escaped characters
      if (char === '"') {
        if (i + 1 < jsonString.length) {
          const nextChar = jsonString[i + 1];

          // journal responses are HTML formated so the final character should be > from the `</p>`
          if (lastChar !== '>') {
            //if (nextChar !== ',' && nextChar !== '}' && nextChar !== ':') {
            sanitized += '&quot;';
          } else {
            insideString = !insideString;
            sanitized += char;
          }
        } else {
          // end of string
          sanitized += char;
        }
      } else {
        sanitized += char;
      }
    } else if (char === '"') {
      // Toggle insideString status if it's not an escaped quote
      insideString = !insideString;
      sanitized += char;
    } else {
      sanitized += char; // Append other characters as-is
    }
    lastChar = char;
  }

  return sanitized;
}

const encodeInnerHtmlInString = (inputString: string) => {
  return inputString.replace(/<p>(.*?)<\/p>/g, (match, innerContent) => {
    // Encode special HTML characters in the inner content
    const encodedContent = innerContent
      .replace(/&/g, '&amp;') // Encode &
      .replace(/"/g, '&quot;') // Encode "
      .replace(/'/g, '&#39;') // Encode '
      .replace(/</g, '&lt;') // Encode <
      .replace(/>/g, '&gt;'); // Encode >

    // Return the reconstructed <p> with the encoded content
    return `<p>${encodedContent}</p>`;
  });
};

/**
 * Transforms a mongo Journal object to a new Journal object based on the provided schema.
 */
export function transformJournal(
  mongoJournal: MongoJournal,
  owner: string,
  logger: Logger
): Schema['Journal']['createType'] {
  // If the mongo journal is encrypted, decryption is needed
  const encryptionUtil = EncryptionUtil.getInstance();

  const journalType = getJournalType(mongoJournal.category);

  // Extract responses from data
  const data = mongoJournal.encrypted
    ? encryptionUtil.decrypt(mongoJournal.data)
    : mongoJournal.data;

  let responses = [];
  logger.info('Journal details', { size: data.length, journalType });

  // If the type is one that needs to be parsed
  if (
    journalType === 'MORNING_MINDSET' ||
    journalType === 'EVENING_REVIEW' ||
    journalType === 'WEEKLY_REVIEW' ||
    journalType === 'MONTHLY_REVIEW'
  ) {
    const sanitizedData = encodeInnerHtmlInString(data);
    logger.debug('JSON sanitized pre-parse (replaced)', { sanitizedData });
    const parsedResponses = JSON.parse(sanitizedData);

    responses = parsedResponses.map(
      (entry: { answer: string }) => entry.answer
    );
  } else {
    responses = [data];
  }

  // Generate UUID for the journal
  const id = uuidV5('journal' + mongoJournal._id.toString(), UUID_NAMESPACE);

  // Return transformed journal
  return {
    id,
    owner,
    datetime: new Date(mongoJournal.createTimestamp).toISOString(),
    journalType: journalType,
    customPrompts: mongoJournal.prompt?.text ? [mongoJournal.prompt.text] : [],
    responses: responses
  };
}
