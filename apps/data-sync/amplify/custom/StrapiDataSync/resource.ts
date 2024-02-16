import { secret } from "@aws-amplify/backend";
import { BackendIdentifier } from "@aws-amplify/plugin-types";
import * as url from "node:url";
import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as apiGateway from "aws-cdk-lib/aws-apigateway";
import * as nodeJsLambda from "aws-cdk-lib/aws-lambda-nodejs";
import * as iam from "aws-cdk-lib/aws-iam";
import * as sns from "aws-cdk-lib/aws-sns";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as subscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import * as construct from "constructs";
import { getBackendIdentifier } from "../utils/get-backend-identifier";

const lambdaStrapiSyncRole = process.env["STRAPI_SYNC_LAMBDA_ROLE"] ?? "";

export class StrapiDataSync extends construct.Construct {
  backendIdentifier: BackendIdentifier;
  constructor(scope: construct.Construct, id: string) {
    super(scope, id);

    // Set the backend identifier to resolve secrets
    this.backendIdentifier = getBackendIdentifier(this);

    // Define the SQS Dead Letter Queue
    const sqsDeadLetterQueue = new sqs.Queue(this, id + "DeadLetterQueue", {
      retentionPeriod: cdk.Duration.days(7),
    });

    // Define the SQS Queue
    const sqsQueue = new sqs.Queue(this, id + "Queue", {
      visibilityTimeout: cdk.Duration.seconds(30),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: sqsDeadLetterQueue,
      },
    });

    // Define the SNS Topic
    const snsTopic = new sns.Topic(this, id + "Topic");

    // Subscribe SQS to SNS
    snsTopic.addSubscription(new subscriptions.SqsSubscription(sqsQueue));

    const APPSYNC_APP_ID = this.getSecretsValue("appsync-app-id");
    const APPSYNC_ENDPOINT = this.getSecretsValue("appsync-endpoint");

    // Define the IAM role for lambda
    const nodeLambdaRole = new iam.Role(this, id + "NodeLambdaRole", {
      assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
      roleName: lambdaStrapiSyncRole,
    });

    // Define the policy statement for appsync
    const appsyncPolicyStatement = new iam.PolicyStatement({
      actions: ["appsync:GraphQL"],
      resources: [
        `arn:aws:appsync:${process.env.AWS_REGION}:${process.env.CDK_DEFAULT_ACCOUNT}:apis/${APPSYNC_APP_ID}/*`,
      ],
    });

    // Add appsync policy statement to lambda role
    nodeLambdaRole.addToPolicy(appsyncPolicyStatement);

    // Define the policy statement for cloudwatch
    const cloudwatchPolicyStatement = new iam.PolicyStatement({
      actions: [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents",
      ],
      resources: [
        `arn:aws:logs:${process.env.AWS_REGION}:${process.env.CDK_DEFAULT_ACCOUNT}:*`,
      ],
    });

    // Add cloudwatch policy statement to lambda role
    nodeLambdaRole.addToPolicy(cloudwatchPolicyStatement);

    // Define the Lambda function
    const nodeLambda = new nodeJsLambda.NodejsFunction(this, id + "Lambda", {
      entry: url.fileURLToPath(new URL("lambda.ts", import.meta.url)),
      environment: {
        APPSYNC_APP_ID,
        APPSYNC_ENDPOINT,
      },
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(15),
      role: nodeLambdaRole,
    });

    // Trigger Lambda from SQS messages
    nodeLambda.addEventSource(new lambdaEventSources.SqsEventSource(sqsQueue));

    // Define the API Gateway
    const apiGatewayApi = new apiGateway.RestApi(this, id + "Api");

    // Add an API Key
    const apiGatewayApiKey = new apiGateway.ApiKey(this, id + "ApiKey");

    // Create a usage plan
    const apiGatewayUsagePlan = new apiGateway.UsagePlan(
      this,
      id + "UsagePlan",
    );

    // Associate usage plan with API Key
    apiGatewayUsagePlan.addApiKey(apiGatewayApiKey);

    // Define an API Gateway role with permissions to publish to SNS
    const apiGatewayRole = new iam.Role(this, id + "ApiGatewayRole", {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
    });
    snsTopic.grantPublish(apiGatewayRole);

    // Add a POST method to the API Gateway to publish to SNS
    const apiGatewayIntegration = new apiGateway.AwsIntegration({
      service: "sns",
      integrationHttpMethod: "POST",
      path: "/",
      options: {
        credentialsRole: apiGatewayRole,
        integrationResponses: [{ statusCode: "200" }],
        requestParameters: {
          "integration.request.header.Content-Type":
            "'application/x-www-form-urlencoded'",
        },
        requestTemplates: {
          "application/json": `Action=Publish&TopicArn=$util.urlEncode('${snsTopic.topicArn}')&Message=$util.urlEncode($input.body)`,
        },
      },
    });

    const apiGatewayApiResource = apiGatewayApi.root.addResource("sync");
    apiGatewayApiResource.addMethod("POST", apiGatewayIntegration, {
      methodResponses: [{ statusCode: "200" }],
      apiKeyRequired: true,
    });

    // Associate the Usage Plan with the API Stage
    apiGatewayUsagePlan.addApiStage({
      api: apiGatewayApi,
      stage: apiGatewayApi.deploymentStage,
    });
  }

  getSecretsValue(name: string) {
    return secret(name).resolve(this, this.backendIdentifier).unsafeUnwrap();
  }
}
