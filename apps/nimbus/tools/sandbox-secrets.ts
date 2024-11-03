import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'dotenv';
import { SANDBOX_IDENTIFIER } from './aws-env';

const secretsPath = path.resolve('.env.secrets');

async function setSecret(name: string, value: string) {
  return new Promise<void>((resolve, reject) => {
    const command = [
      'npx ampx sandbox secret set',
      name,
      '--profile elrond-dev/gd-elrond',
      ...(SANDBOX_IDENTIFIER ? [`--identifier ${SANDBOX_IDENTIFIER}`] : [])
    ].join(' ');

    const process = exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error setting secret for ${name}:`, error);
        return reject(error);
      }

      if (stderr) {
        console.error(`stderr for ${name}:`, stderr);
      }

      console.log(`stdout for ${name}:`, stdout);
      resolve();
    });

    // Write the secret value to stdin when prompted
    process.stdin?.write(`${value}`);
    process.stdin?.end();
  });
}

async function execute() {
  if (!fs.existsSync(secretsPath)) {
    console.log(
      'Setup .env.secrets file in the root folder of nimbus app. Follow the confluence doc for getting started: https://github.com/GrowthDay/client/blob/main/apps/nimbus/README.md'
    );
    return;
  }

  const secrets = parse(fs.readFileSync(secretsPath));
  console.log('secrets:', secrets);

  for (const name in secrets) {
    console.log(`Setting up: ${name}`);
    try {
      await setSecret(name, secrets[name]);
    } catch (error) {
      console.error(`Failed to set secret for ${name}:`, error);
    }
  }
}

void execute();
