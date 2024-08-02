import { Logger } from '@aws-lambda-powertools/logger';
import { Handler } from 'aws-cdk-lib/aws-lambda';
import {
  S3Client,
  CopyObjectCommand,
  ListObjectsV2Command
} from '@aws-sdk/client-s3';

const logger = new Logger({
  serviceName: 'PersonaliseDatasetPreparer',
  logLevel: 'INFO'
});

const {
  AWS_REGION = 'us-east-1',
  BUCKET_SOURCE = '',
  BUCKET_DESTINATION = ''
} = process.env;

const folders = ['entity-interactions', 'entity-items', 'users'];

const s3 = new S3Client({ region: AWS_REGION });

export const handler: Handler = async () => {
  logger.info('Starting copying initial datasets to S3 bucket');

  try {
    await Promise.all(folders.map((folder) => copyFolder(folder)));

    logger.info(
      `Successfully copied folders ${folders.join(', ')} from ${BUCKET_SOURCE} to ${BUCKET_DESTINATION}`
    );
  } catch (error) {
    logger.error(`Error copying folders`, { error });
  }
};

const copyFolder = async (folder: string) => {
  const listedObjects = await s3.send(
    new ListObjectsV2Command({
      Bucket: BUCKET_SOURCE,
      Prefix: `${folder}/`
    })
  );

  const copyPromises = listedObjects.Contents?.map(async (object) => {
    const copyParams = {
      Bucket: BUCKET_DESTINATION,
      CopySource: `${BUCKET_SOURCE}/${object.Key}`,
      Key: object.Key!
    };

    logger.info(`Copying file ${object.Key}`);

    await s3.send(new CopyObjectCommand(copyParams));
  });

  await Promise.all(copyPromises || []);
};
