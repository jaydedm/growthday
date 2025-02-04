import { createObjectCsvWriter } from 'csv-writer';
import { parse } from 'csv-parse';
import fs from 'fs';

const OUTPUT_FOLDER = 'output';
const FAILED_FILE = `${OUTPUT_FOLDER}/failed.csv`;
const SUCCESS_FILE = `${OUTPUT_FOLDER}/success.csv`;
const PROCESSED_FILE = `${OUTPUT_FOLDER}/processed.csv`;

// CSV Writers
const successWriter = createObjectCsvWriter({
  path: SUCCESS_FILE,
  append: true,
  header: [
    { id: 'email', title: 'email' },
    { id: 'uuid', title: 'uuid' }
  ]
});

const failureWriter = createObjectCsvWriter({
  path: FAILED_FILE,
  append: true,
  header: [
    { id: 'email', title: 'email' },
    { id: 'uuid', title: 'uuid' },
    { id: 'error', title: 'error' }
  ]
});

// CSV Writer for processed transactions
const processedWriter = createObjectCsvWriter({
  path: PROCESSED_FILE,
  append: true,
  header: [
    { id: 'email', title: 'email' },
    { id: 'uuid', title: 'uuid' },
    { id: 'processedAt', title: 'processedAt' }
  ]
});

export async function getSuccessWriter() {
  if (!fs.existsSync(SUCCESS_FILE)) {
    await successWriter.writeRecords([{ email: 'email', uuid: 'uuid' }]);
  }
  return successWriter;
}

export async function getFailureWriter() {
  if (!fs.existsSync(FAILED_FILE)) {
    await failureWriter.writeRecords([
      { email: 'email', uuid: 'uuid', error: 'error' }
    ]);
  }
  return failureWriter;
}

export async function getProcessedWriter() {
  if (!fs.existsSync(PROCESSED_FILE)) {
    await processedWriter.writeRecords([
      { email: 'email', uuid: 'uuid', processedAt: 'processedAt' }
    ]);
  }
  return processedWriter;
}

export function readUsersCsv<T>(
  inputFile: string,
  mappingFn: (row: any) => T
): Promise<Map<string, T>> {
  return new Promise((resolve, reject) => {
    const inputUsers: Map<string, T> = new Map();
    fs.createReadStream(inputFile)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        inputUsers.set(row.uuid, mappingFn(row));
      })
      .on('end', () => {
        resolve(inputUsers);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

// Initialize processed users from CSV file
export async function initializeProcessedUsers(): Promise<Map<string, string>> {
  const filePath = PROCESSED_FILE;
  const processedUsers = new Map<string, string>();

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log('No existing processed users file found. Starting fresh.');
    return processedUsers;
  }

  return new Promise((resolve) => {
    fs.createReadStream(filePath)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        processedUsers.set(row.uuid, row.processedAt);
      })
      .on('end', () => {
        console.log(
          `Loaded ${processedUsers.size} processed transactions from file`
        );
        resolve(processedUsers);
      })
      .on('error', (error) => {
        console.error('Error reading processed transactions file:', error);
        // Don't reject, return empty map instead
        resolve(new Map());
      });
  });
}
