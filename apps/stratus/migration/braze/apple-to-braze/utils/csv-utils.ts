import { createObjectCsvWriter } from 'csv-writer';
import { parse } from 'csv-parse';
import fs from 'fs';

const OUTPUT_FOLDER = 'output';
const PROCESSED_FILE = `${OUTPUT_FOLDER}/processed_transactions.csv`;

// CSV Writers
export const successWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/success.csv`,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' }
  ]
});

export const failureWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/failure.csv`,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'error', title: 'ERROR' }
  ]
});

// CSV Writer for processed transactions
export const processedWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/processed_transactions.csv`,
  append: true,
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'processedAt', title: 'PROCESSED_AT' }
  ]
});

export const readUsersCsv = (inputFile: string) => {
  return new Promise((resolve, reject) => {
    const userMap = new Map();
    fs.createReadStream(inputFile)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        const [firstName, lastName] = (row.fullName || '').split(' ');
        userMap.set(row.uuid, {
          uuid: row.uuid,
          email: row.email,
          first_name: firstName || '',
          last_name: lastName || '',
          phone: row.phoneNumber,
          transactionId: row.transactionId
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
export async function initializeProcessedTransactions() {
  const filePath = `${OUTPUT_FOLDER}/${PROCESSED_FILE}`;
  const processedTransactions = new Map();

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
