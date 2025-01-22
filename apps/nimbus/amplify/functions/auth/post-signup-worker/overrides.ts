import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as cdk from 'aws-cdk-lib';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import type { Backend } from '../../../backend';
import { getResourceName } from '../../../utils/get-resource-name';

export const postSignupWorkerQueueId = 'PostSignupWorkerQueue';

function createSqsResource(backend: Backend) {
  const stack = backend.stack;

  const deadLetterQueue = new sqs.Queue(
    stack,
    'PostSignupWorkerDeadLetterQueue',
    {
      queueName: getResourceName('PostSignupWorkerDeadLetterQueue'),
      retentionPeriod: cdk.Duration.days(7)
    }
  );

  return new sqs.Queue(stack, postSignupWorkerQueueId, {
    queueName: getResourceName(postSignupWorkerQueueId),
    visibilityTimeout: cdk.Duration.seconds(10),
    deadLetterQueue: {
      maxReceiveCount: 1,
      queue: deadLetterQueue
    }
  });
}

export function overridePostSignUpWorker(backend: Backend) {
  const sqsQueue = createSqsResource(backend);

  backend.postSignUpWorker.resources.lambda.addEventSource(
    new lambdaEventSources.SqsEventSource(sqsQueue)
  );

  [
    backend.preSignUp,
    backend.postSignupConfirmation,
    backend.postAuthentication
  ].forEach((fn) => {
    fn.addEnvironment('SQS_QUEUE_URL', sqsQueue.queueUrl);
    sqsQueue.grantSendMessages(fn.resources.lambda);
  });
}
