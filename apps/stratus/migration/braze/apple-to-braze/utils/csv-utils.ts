import { createObjectCsvWriter } from 'csv-writer';
import { parse } from 'csv-parse';
import fs from 'fs';
import { AppleUser } from '../types';
import { splitName } from '../../../common/utils';

const OUTPUT_FOLDER = 'output';
const FAILED_FILE = `${OUTPUT_FOLDER}/failed.csv`;
const SUCCESS_FILE = `${OUTPUT_FOLDER}/success.csv`;
const PROCESSED_FILE = `${OUTPUT_FOLDER}/processed_transactions.csv`;

// CSV Writers
const successWriter = createObjectCsvWriter({
  path: SUCCESS_FILE,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' }
  ]
});

const failureWriter = createObjectCsvWriter({
  path: FAILED_FILE,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'error', title: 'ERROR' }
  ]
});

// CSV Writer for processed transactions
const processedWriter = createObjectCsvWriter({
  path: PROCESSED_FILE,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'processedAt', title: 'PROCESSED_AT' }
  ]
});

export async function getSuccessWriter() {
  if (!fs.existsSync(SUCCESS_FILE)) {
    await successWriter.writeRecords([
      { uuid: 'UUID', transactionId: 'TRANSACTION_ID' }
    ]);
  }
  return successWriter;
}

export async function getFailureWriter() {
  if (!fs.existsSync(FAILED_FILE)) {
    await failureWriter.writeRecords([
      { uuid: 'UUID', transactionId: 'TRANSACTION_ID', error: 'ERROR' }
    ]);
  }
  return failureWriter;
}

export async function getProcessedWriter() {
  if (!fs.existsSync(PROCESSED_FILE)) {
    await processedWriter.writeRecords([
      {
        uuid: 'UUID',
        transactionId: 'TRANSACTION_ID',
        processedAt: 'PROCESSED_AT'
      }
    ]);
  }
  return processedWriter;
}

export const readUsersCsv = (
  inputFile: string
): Promise<Map<string, AppleUser>> => {
  return new Promise((resolve, reject) => {
    const userMap: Map<string, AppleUser> = new Map();
    fs.createReadStream(inputFile)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        const { firstName, lastName } = splitName(row.fullName || '');
        userMap.set(row.uuid, {
          uuid: row.uuid.trim(),
          email: row.email,
          first_name: firstName,
          last_name: lastName,
          phone: row.phoneNumber.trim(),
          transactionId: row.transactionId.trim()
        });
      })
      .on('end', () => {
        resolve(userMap);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

// Initialize processed transactions from CSV file
export async function initializeProcessedTransactions(): Promise<
  Map<string, string>
> {
  const filePath = PROCESSED_FILE;
  const processedTransactions = new Map<string, string>();

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log(
      'No existing processed transactions file found. Starting fresh.'
    );
    return processedTransactions;
  }

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        processedTransactions.set(row.TRANSACTION_ID, row.PROCESSED_AT);
      })
      .on('end', () => {
        console.log(
          `Loaded ${processedTransactions.size} processed transactions from file`
        );
        resolve(processedTransactions);
      })
      .on('error', (error) => {
        console.error('Error reading processed transactions file:', error);
        // Don't reject, return empty map instead
        resolve(new Map());
      });
  });
}
