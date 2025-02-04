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

export function writeLog(msg: string) {
  console.log(msg);
  fs.appendFileSync(LOG_FILE, `${msg}\n`, { encoding: 'utf8' });
}
