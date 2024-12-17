import fs from 'fs';

const LOG_FILE = 'output/log.txt';

export function writeProcessing(email: string) {
  writeLog(`PROCESSING: ${email}`);
  writeLog('===');
}

export function writeProcessed(
  index: number,
  totalCount: number,
  email: string
) {
  writeLog('===');
  writeLog(`PROCESSED ${index + 1}/${totalCount}: ${email}\n`);
}

export function writeTransaction(
  eventType: string,
  eventTime: string,
  product: string,
  productId: string,
  originalTransactionId: string
) {
  writeLog(
    `${eventType} ${eventTime} ${product} ${productId} ${originalTransactionId}`
  );
}

export function writeLog(msg: string) {
  console.log(msg);
  fs.appendFileSync(LOG_FILE, `${msg}\n`, { encoding: 'utf8' });
}
