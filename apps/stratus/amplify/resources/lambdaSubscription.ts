import * as sqs from 'aws-cdk-lib/aws-sqs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';

/** Configures SQS event source mappings between provided queues and Lambda functions with a batch size of 10 */
export function configurePaymentLambdaSubscription(
  lambdaMapping: Map<sqs.Queue, IFunction>
) {
  lambdaMapping.forEach((lambdaFn, queue) => {
    lambdaFn.addEventSource(
      new SqsEventSource(queue, {
        batchSize: 10
      })
    );
  });
}
