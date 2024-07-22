import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'dotenv';
import { SANDBOX_IDENTIFER } from './aws-env';

const secretsPath = path.resolve('.env.secrets');

async function setSecret(name: string, value: string) {
  return new Promise<void>((resolve, reject) => {
    const process = spawn('npx', [
      'ampx',
      'sandbox',
      'secret',
      'set',
      name,
      '--profile',
      'elrond-dev/gd-elrond',
      ...(SANDBOX_IDENTIFER ? ['--identifier', SANDBOX_IDENTIFER] : [])
    ]);
    process.stdout.on('data', (data) => {
      if (data.toString().includes('Enter secret value')) {
        process.stdin.write(`${value}\n`);
        process.stdin.end();
        resolve();
      }
    });
    process.stderr.on('error', (data) => {
      reject(data);
    });
  });
}

async function execute() {
  if (!fs.existsSync(secretsPath)) {
    console.log(
      'Setup .env.secrets file in the root folder of nimbus app. Follow the confluence doc for getting started: https://github.com/GrowthDay/client/blob/main/apps/nimbus/README.md'
    );
    return;
  }
  const secrets = parse(fs.readFileSync('./.env.secrets'));
  console.log('secrets', secrets);
  for (const name in secrets) {
    console.log(`Setting up: ${name}`);
    await setSecret(name, secrets[name]);
  }
}

void execute();
