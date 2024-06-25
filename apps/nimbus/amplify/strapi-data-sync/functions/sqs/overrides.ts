import * as iam from "aws-cdk-lib/aws-iam";
import { IFunction } from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import { Queue } from "aws-cdk-lib/aws-sqs";

export function overrideSqsHandlerResource(lambda: IFunction, sqsQueue: Queue) {
  lambda.addEventSource(
    new lambdaEventSources.SqsEventSource(sqsQueue, {
      batchSize: 1
    })
  );

  lambda.addToRolePolicy(
    // Define the policy statement for parameter store
    new iam.PolicyStatement({
      actions: [
        "ssm:GetParameterHistory",
        "ssm:GetParametersByPath",
        "ssm:GetParameters",
        "ssm:GetParameter",
        "ssm:DescribeParameters"
      ],
      resources: [
        `arn:aws:ssm:${lambda.stack.region}:${lambda.stack.account}:parameter/amplify/*`
      ]
    })
  );
}
