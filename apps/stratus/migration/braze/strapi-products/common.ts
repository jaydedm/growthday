import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';

export function reduceToObject<T>(list: T[]): Record<number, T> {
  return list.reduce(
    (acc, item, index) => {
      acc[index + 1] = {
        id: index + 1,
        ...item
      };
      return acc;
    },
    {} as Record<number, T>
  );
}

export function readCsv(inputFile: string, delimiter = ',') {
  return fs.createReadStream(path.join(__dirname, inputFile)).pipe(
    parse({
      columns: (header) => header.map((it) => it.trim().toLowerCase()),
      delimiter
    })
  );
}

export function writeJsonToFile<T>(obj: T, outputFile: string) {
  const json = JSON.stringify(obj, null, 2);

  fs.writeFile(outputFile, json, 'utf8', (err) => {
    if (err) {
      console.error('Error writing file:', err);
      return;
    }
    console.info(`JSON data has been written to ${outputFile}`);
  });
}
