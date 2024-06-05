import * as cdk from "aws-cdk-lib";
import * as apiGateway from "aws-cdk-lib/aws-apigateway";
import { HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodeJsLambda from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as subscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as constructs from "constructs";
import * as url from "node:url";
import { getResourceName } from "../utils/get-resource-name";

export class StrapiDataSync extends constructs.Construct {
  readonly id: string;
  readonly apiGatewayApi: apiGateway.RestApi;
  readonly snsTopic: sns.Topic;
  readonly sqsQueue: sqs.Queue;
  readonly snsPublisherHandler: lambda.IFunction;
  readonly strapiApiUrl: ssm.IStringParameter;
  readonly strapiApiKey: ssm.IStringParameter;

  constructor(scope: constructs.Construct, id: string) {
    super(scope, id);
    this.id = id;

    this.strapiApiUrl = ssm.StringParameter.fromStringParameterName(this, 'strapiApiUrl', '/amplify/strapi-data-sync/strapi-api-url');
    this.strapiApiKey = ssm.StringParameter.fromStringParameterName(this, 'strapiApiKey', '/amplify/strapi-data-sync/strapi-api-key');
    // Initialize SQS resources including a dead letter queue
    this.sqsQueue = this.createSqsResources();
    // Setup an SNS topic and subscribe the SQS queue to it
    this.snsTopic = this.createSnsTopic();
    // Create an API Gateway to handle incoming requests
    this.apiGatewayApi = this.createApiGateway();
    // Allocate the Lambda function that is triggered directly by the API Gateway
    this.snsPublisherHandler = this.createSnsPublisherHandler();
    // Setup API Gateway integration with the SNS topic
    this.setupApiGatewaySnsIntegration();
    // Setup API Gateway integration with the Sync Lambda
    this.setupApiGatewaySyncLambdaIntegration();
  }

  // Create SQS resources including a dead letter queue for handling message processing failures
  createSqsResources(): sqs.Queue {
    // Define the SQS Dead Letter Queue
    const deadLetterQueue = new sqs.Queue(this, `${this.id}DeadLetterQueue`, {
      queueName: this.createName("DeadLetterQueue"),
      retentionPeriod: cdk.Duration.days(7),
    });

    // Define the SQS Queue
    return new sqs.Queue(this, `${this.id}Queue`, {
      queueName: this.createName("Queue"),
      visibilityTimeout: cdk.Duration.seconds(120),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: deadLetterQueue,
      },
    });
  }

  // Setup an SNS topic and subscribe the SQS queue to it for decoupled message processing
  createSnsTopic(): sns.Topic {
    // Define the SNS Topic
    const topic = new sns.Topic(this, `${this.id}Topic`, {
      topicName: this.createName("Topic"),
    });

    // Subscribe SQS to SNS
    topic.addSubscription(
      new subscriptions.SqsSubscription(this.sqsQueue, {
        rawMessageDelivery: true,
      }),
    );

    return topic;
  }

  // Initialize API Gateway to define endpoints for triggering Lambdas and external interactions
  createApiGateway(): apiGateway.RestApi {
    // Define the API Gateway
    const api = new apiGateway.RestApi(this, `${this.id}Api`, {
      restApiName: this.createName("Api"),
    });

    // Add an API Key
    const apiKey = new apiGateway.ApiKey(this, `${this.id}ApiKey`, {
      apiKeyName: this.createName("ApiKey"),
    });

    // Create a usage plan
    const usagePlan = new apiGateway.UsagePlan(this, `${this.id}UsagePlan`, {
      name: this.createName("UsagePlan"),
    });

    // Associate usage plan with API Key
    usagePlan.addApiKey(apiKey);

    // Associate the Usage Plan with the API Stage
    usagePlan.addApiStage({
      api: api,
      stage: api.deploymentStage,
    });

    return api;
  }

  // Setup Lambda function to be directly triggered by the API Gateway for specific tasks
  createSnsPublisherHandler(): lambda.IFunction {
    // Define the IAM role for sync lambda
    const role = new iam.Role(this, `${this.id}SnsPublisherHandlerRole`, {
      assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
      roleName: this.createName("SnsPublisherHandlerRole"),
    });

    // Add basic lambda execution policy statement to lambda role
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        "service-role/AWSLambdaBasicExecutionRole",
      ),
    );

    role.addToPolicy(
      // Define the policy statement for sns publishing
      new iam.PolicyStatement({
        actions: ["sns:Publish"],
        resources: [this.snsTopic.topicArn],
      }),
    );

    // Define the Lambda function that listens to sync collection requests and publishing to sns topic
    return new nodeJsLambda.NodejsFunction(
      this,
      `${this.id}SnsPublisherHandler`,
      {
        entry: url.fileURLToPath(
          new URL("functions/sns-publisher/handler.ts", import.meta.url),
        ),
        environment: {
          STRAPI_URL: this.strapiApiUrl.stringValue,
          STRAPI_API_KEY: this.strapiApiKey.stringValue,
          SNS_TOPIC_ARN: this.snsTopic.topicArn,
        },
        runtime: lambda.Runtime.NODEJS_20_X,
        timeout: cdk.Duration.seconds(120),
        role,
        functionName: this.createName("SnsPublisherHandler"),
      },
    );
  }

  // Method to setup API Gateway integration with the SNS topic
  setupApiGatewaySnsIntegration(): void {
    // Define an API Gateway role with permissions to publish to SNS
    const role = new iam.Role(this, `${this.id}SnsApiGatewayRole`, {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
      roleName: this.createName("ApiSns"),
    });
    this.snsTopic.grantPublish(role);

    // Setup the API Gateway integration with the SNS topic
    const snsIntegration = new apiGateway.AwsIntegration({
      service: "sns",
      integrationHttpMethod: HttpMethod.POST,
      path: `/${this.snsTopic.topicArn.split(":").slice(-1)[0]}`, // Extracting the topic name from the ARN
      options: {
        credentialsRole: role,
        integrationResponses: [{ statusCode: "200" }],
        requestParameters: {
          "integration.request.header.Content-Type":
            "'application/x-www-form-urlencoded'",
        },
        requestTemplates: {
          "application/json": `Action=Publish&TopicArn=$util.urlEncode('${this.snsTopic.topicArn}')&Message=$util.urlEncode($input.body)`,
        },
      },
    });

    // Add a new resource for the webhook and configure the POST method
    const resource = this.apiGatewayApi.root.addResource("webhook");

    resource.addMethod("POST", snsIntegration, {
      methodResponses: [{ statusCode: "200" }],
      apiKeyRequired: true,
    });
  }

  // Method to setup API Gateway integration with the Sync Lambda
  setupApiGatewaySyncLambdaIntegration(): void {
    // Define the resource with a path parameter for the collection name
    const apiGatewayStrapiSyncResource =
      this.apiGatewayApi.root.addResource("sync");

    // Configure the POST method to trigger the Sync Lambda
    apiGatewayStrapiSyncResource.addMethod(
      "POST",
      new apiGateway.LambdaIntegration(this.snsPublisherHandler),
      {
        apiKeyRequired: true, // Set to true if you require an API key for this endpoint
      },
    );
  }

  // Method to create unique name for services
  createName(serviceName: string) {
    return `${getResourceName(serviceName)}StrapiSync`;
  }
}
