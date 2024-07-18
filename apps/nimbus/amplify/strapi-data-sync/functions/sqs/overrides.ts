import { IFunction } from 'aws-cdk-lib/aws-lambda';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import { Queue } from 'aws-cdk-lib/aws-sqs';

export function overrideSqsHandlerResource(lambda: IFunction, sqsQueue: Queue) {
  lambda.addEventSource(
    new lambdaEventSources.SqsEventSource(sqsQueue, {
      batchSize: 1
    })
  );
}
