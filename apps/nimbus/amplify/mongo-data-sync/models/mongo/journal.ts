import { Logger } from '@aws-lambda-powertools/logger';
// @ts-ignore: Suppress implicit 'any' type error
import dJSON from 'dirty-json';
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
  // Generate UUID for the journal
  const id = uuidV5('journal' + mongoJournal._id.toString(), UUID_NAMESPACE);

  // Extract responses from data
  const data = mongoJournal.encrypted
    ? encryptionUtil.decrypt(mongoJournal.data)
    : mongoJournal.data;

  let responses = [''];
  logger.info('Journal details', {
    id: mongoJournal._id,
    size: data?.length,
    journalType
  });

  if (data?.length > 400000) {
    logger.error('TOO_BIG to Migrate', { id: mongoJournal._id });
    return {
      id,
      owner,
      datetime: new Date(mongoJournal.createTimestamp).toISOString(),
      journalType: journalType,
      customPrompts: mongoJournal.prompt?.text
        ? [mongoJournal.prompt.text]
        : [],
      responses: [''],
      images: []
    };
  }

  // If the type is one that needs to be parsed
  if (
    journalType === 'MORNING_MINDSET' ||
    journalType === 'EVENING_REVIEW' ||
    journalType === 'WEEKLY_REVIEW' ||
    journalType === 'MONTHLY_REVIEW'
  ) {
    if (
      data.startsWith('[{') &&
      data.endsWith('}]') &&
      data.includes('question') &&
      data.includes('answer')
    ) {
      let parsedResponses;
      try {
        parsedResponses = JSON.parse(data!);
      } catch (e: any) {
        try {
          parsedResponses = dJSON.parse(data!);
        } catch (e: any) {
          logger.error(`JOURNAL_PARSE FAILURE  to parse JSON: ${e.message}`);
          responses = [data];
        }
      }

      if (parsedResponses) {
        try {
          responses = parsedResponses.map(
            (entry: { answer: string }) => entry.answer
          );
        } catch (e: any) {
          logger.warn(`Map responses failure.`);
          responses = [data];
        }
      }
    } else {
      responses = [data];
    }
  } else {
    responses = [data];
  }

  // Return transformed journal
  return {
    id,
    owner,
    datetime: new Date(mongoJournal.createTimestamp).toISOString(),
    journalType: journalType,
    customPrompts: mongoJournal.prompt?.text ? [mongoJournal.prompt.text] : [],
    responses: responses,
    images: []
  };
}
