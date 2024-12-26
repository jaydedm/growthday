import { Schema } from '../../../data/resource';
import { EncryptionUtil } from '../../utils/encryption-util';
import { v5 as uuidV5 } from 'uuid';
import { UUID_NAMESPACE } from '../../../strapi-data-sync/functions/sqs/utils/uuid-namespace';
import { ObjectId } from 'mongodb';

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
  owner: string
): Schema['Journal']['createType'] {
  // If the mongo journal is encrypted then decryption is needed
  const encryptionUtil = EncryptionUtil.getInstance();

  const journalType = getJournalType(mongoJournal.category);

  //TODO image handling
  return {
    id: uuidV5('journal' + mongoJournal._id.toString(), UUID_NAMESPACE),
    owner,
    datetime: new Date(mongoJournal.createTimestamp).toISOString(),
    journalType: journalType,
    customPrompts: mongoJournal.prompt ? [mongoJournal.prompt.text] : [],
    responses: mongoJournal.encrypted
      ? [encryptionUtil.decrypt(mongoJournal.data)]
      : [mongoJournal.data]
  };
}
