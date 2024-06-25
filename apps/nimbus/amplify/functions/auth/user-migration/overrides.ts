import * as iam from "aws-cdk-lib/aws-iam";
import { IFunction } from "aws-cdk-lib/aws-lambda";

export function overrideUserMigrationResource(lambda: IFunction) {
  lambda.addToRolePolicy(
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
