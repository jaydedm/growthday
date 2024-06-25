import * as iam from "aws-cdk-lib/aws-iam";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { IFunction } from "aws-cdk-lib/aws-lambda";

export function overridePreSignUpResource(lambda: IFunction) {
  lambda.addToRolePolicy(
    new PolicyStatement({
      actions: [
        "cognito-idp:AdminLinkProviderForUser",
        "cognito-idp:ListUsers"
      ],
      resources: [
        `arn:aws:cognito-idp:${lambda.stack.region}:${lambda.stack.account}:userpool/*`
      ]
    })
  );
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
