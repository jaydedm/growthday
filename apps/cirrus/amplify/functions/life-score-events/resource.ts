import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';

import { Backend } from '../../backend';
import { subscribeLambda } from '../../utils/sqs-resource';
import { LifeScoreEventsConstruct } from '../../events/life-score-events-construct';

export const lifeScoreHandler = defineFunction({
  name: 'lifeScoreHandler',
  entry: './handler.ts',
  environment: { LOG_LEVEL: 'INFO' }
});

export const configureLifeScoreHandler = (
  backend: Backend,
  construct: LifeScoreEventsConstruct,
  datasetArn: string
) => {
  const lambda = backend.lifeScoreHandler.resources.lambda;

  // Add policy to update USER dataset
  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['personalize:PutUsers'],
      resources: [datasetArn, `${datasetArn}/*`]
    })
  );

  backend.lifeScoreHandler.addEnvironment('DATASET_ARN', datasetArn);

  subscribeLambda(lambda, construct.queue);
};
