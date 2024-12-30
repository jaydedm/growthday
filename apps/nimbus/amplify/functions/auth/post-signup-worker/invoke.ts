import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import type { PostSignupInput } from './handler';

const sqsQueueUrl = getEnvVarBySuffix(process.env, 'SQS_QUEUE_URL');
const sqsClient = new SQSClient();

export async function invokePostSignupWorker(input: PostSignupInput) {
  const command = new SendMessageCommand({
    QueueUrl: sqsQueueUrl,
    MessageBody: JSON.stringify(input)
  });
  await sqsClient.send(command);
}
