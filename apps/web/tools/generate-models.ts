import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import * as prettier from 'prettier';

const SYNCABLE_MODELS = ['Note', 'RecentPlayed'];

async function execute() {
  const nimbusDir = path.resolve(__dirname, '../../nimbus');
  const schemaPath = path.resolve(__dirname, '../src/models/schema.js');

  execSync('amplify codegen models', {
    stdio: 'inherit',
    cwd: nimbusDir,
  });

  fs.cpSync(
    path.resolve(nimbusDir, 'src/models'),
    path.resolve(__dirname, '../src/models'),
    { recursive: true }
  );

  const schema = require(schemaPath);

  Object.keys(schema.schema.models).forEach((model) => {
    schema.schema.models[model].syncable = SYNCABLE_MODELS.includes(model);
  });

  fs.writeFileSync(
    schemaPath,
    await prettier.format(
      `export const schema = ${JSON.stringify(schema.schema, null, 2)}`,
      {
        parser: 'babel',
      }
    ),
    'utf8'
  );
}
execute();
