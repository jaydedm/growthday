import { createObjectCsvWriter } from 'csv-writer';
import { parse as csvParse } from 'csv-parse';
import fs from 'fs';

const OUTPUT_FOLDER = 'output';
const PROCESSED_FILE = `${OUTPUT_FOLDER}/processed_transactions.csv`;

// CSV Writers
export const successWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/success.csv`,
  append: true,
  header: [
    { id: 'customerId', title: 'Customer ID' },
    { id: 'subscriptionId', title: 'Subscription ID' },
    { id: 'uuid', title: 'UUID' },
    { id: 'timestamp', title: 'Timestamp' }
  ]
});

export const failureWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/failure.csv`,
  append: true,
  header: [
    { id: 'customerId', title: 'Customer ID' },
    { id: 'subscriptionId', title: 'Subscription ID' },
    { id: 'uuid', title: 'UUID' },
    { id: 'error', title: 'Error' },
    { id: 'timestamp', title: 'Timestamp' }
  ]
});

// CSV Writer for processed transactions
export const processedWriter = createObjectCsvWriter({
  path: `${OUTPUT_FOLDER}/processed_transactions.csv`,
  append: true,
  header: [
    { id: 'id', title: 'ID' },
    { id: 'type', title: 'Type' },
    { id: 'timestamp', title: 'Timestamp' }
  ]
});

export function parseCSV(csvData: any): Promise<any> {
  return new Promise((resolve, reject) => {
    csvParse(
      csvData,
      {
        columns: true, // Treat first line as headers
        skip_empty_lines: true,
        trim: true
      },
      (error, records) => {
        if (error) {
          reject(error);
        } else {
          resolve(records);
        }
      }
    );
  });
}

export async function saveProcessedItems(items: any, type: string) {
  const records = items.map((id) => ({
    id,
    type,
    timestamp: new Date().toISOString()
  }));
  await processedWriter.writeRecords(records);
}
