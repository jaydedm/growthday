import { config } from 'dotenv';
import path from 'path';
import ora from 'ora';
import { execSync } from 'child_process';
import Downloader from 'nodejs-file-downloader';
import extract from 'extract-zip';
import fs from 'fs-extra';
import { nanoid } from 'nanoid';
import { Octokit } from '@octokit/rest';
import { rimraf } from 'rimraf';

config({ path: ['.env', '.env.local'] });

const octokit = new Octokit({ auth: process.env.GH_TOKEN });
const tempDirPath = path.resolve(__dirname, 'temp');
const pathResolver = (...input: string[]): string =>
  path.resolve(tempDirPath, ...input);
const outputPath = path.resolve(
  'amplify/strapi-data-sync/functions/sqs/strapi'
);

interface DownloadParams {
  repo: string;
  owner: string;
  callback?: (path: string, spinner: ora.Ora) => void;
}

/**
 * Downloads and extracts a GitHub repository or artifact.
 *
 * @param params - Parameters for the download and extraction process.
 * @param params.repo - The name of the repository.
 * @param params.owner - The owner of the repository.
 * @param params.callback - An optional callback function to execute after extraction.
 * @returns A promise that resolves when the download and extraction are complete.
 */
async function downloadAndExtract({
  repo,
  owner,
  callback
}: DownloadParams): Promise<void> {
  fs.ensureDirSync(tempDirPath);
  const fileName = `${nanoid()}.zip`;
  const filePath = pathResolver(fileName);
  const spinner = ora(`Downloading: ${owner}/${repo}`).start();

  try {
    const response = await downloadArtifact(owner, repo);
    await performDownload(response, fileName, spinner);
    await extractFile(filePath, fileName, spinner);
    callback?.(pathResolver(path.basename(fileName, '.zip')), spinner);
  } catch (e: any) {
    spinner.fail(e.message);
    throw e;
  } finally {
    cleanupTempDir();
  }
}

/**
 * Downloads the latest artifact from a GitHub repository.
 *
 * @param owner - The owner of the repository.
 * @param repo - The name of the repository.
 * @returns A promise that resolves with the download response.
 * @throws If no artifacts are found.
 */
async function downloadArtifact(owner: string, repo: string): Promise<any> {
  const artifacts = await octokit.rest.actions.listArtifactsForRepo({
    owner,
    repo,
    name: 'types'
  });
  const artifact_id = artifacts.data.artifacts[0]?.id;
  if (!artifact_id) throw new Error('No artifacts found');
  return octokit.rest.actions.downloadArtifact({
    owner,
    repo,
    artifact_id,
    archive_format: 'zip'
  });
}

/**
 * Performs the download using nodejs-file-downloader.
 *
 * @param response - The response from the GitHub API.
 * @param fileName - The name of the file to download.
 * @param spinner - The spinner instance for displaying progress.
 * @returns A promise that resolves when the download is complete.
 * @throws If the download response is empty.
 */
async function performDownload(
  response: any,
  fileName: string,
  spinner: ora.Ora
): Promise<void> {
  if (!response) throw new Error('Download response is empty');
  const downloader = new Downloader({
    url: response.url,
    directory: tempDirPath,
    fileName,
    cloneFiles: false
  });
  await downloader.download();
  spinner.succeed(
    `Downloaded: ${
      response.headers['content-disposition'].split('filename=')[1]
    }`
  );
}

/**
 * Extracts a downloaded ZIP file.
 *
 * @param filePath - The path of the ZIP file.
 * @param fileName - The name of the file to extract.
 * @param spinner - The spinner instance for displaying progress.
 * @returns A promise that resolves when the extraction is complete.
 */
async function extractFile(
  filePath: string,
  fileName: string,
  spinner: ora.Ora
): Promise<void> {
  spinner.start(`Extracting: ${fileName}`);
  fs.ensureDirSync(outputPath);
  await extract(filePath, { dir: outputPath });
  spinner.succeed(`Extracted: ${fileName}`);
}

/**
 * Cleans up the temporary directory.
 */
function cleanupTempDir(): void {
  rimraf.sync(tempDirPath);
}

/**
 * Downloads and extracts Strapi typings from a GitHub repository and saves them to the specified output path.
 */
async function downloadStrapiTypings(): Promise<void> {
  await downloadAndExtract({
    owner: 'GrowthDay',
    repo: 'GrowthDayStrapi'
  });
}

/**
 * Main function to download typings, generate API typings, generate search API typings,
 * and format the generated typings using Prettier.
 */
async function download(): Promise<void> {
  await downloadStrapiTypings();
  const spinner = ora('Formatting Typings...').start();
  execSync(`prettier --write "${outputPath}/**/*.{js,jsx,ts,tsx}"`, {
    encoding: 'utf-8',
    stdio: 'inherit'
  });
  spinner.succeed();
}

download();
