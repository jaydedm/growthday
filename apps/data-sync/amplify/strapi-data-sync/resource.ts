import { BackendIdentifier } from "@aws-amplify/plugin-types";
import * as cdk from "aws-cdk-lib";
import * as apiGateway from "aws-cdk-lib/aws-apigateway";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as nodeJsLambda from "aws-cdk-lib/aws-lambda-nodejs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as subscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as constructs from "constructs";
import * as url from "node:url";
import { getBackendIdentifier } from "../utils/get-backend-identifier";

const {
  NIMBUS_APPSYNC_API_ID = "",
  NIMBUS_APPSYNC_ENDPOINT = "",
  STRAPI_URL = "",
  STRAPI_API_KEY = "",
  UUID_NAMESPACE = "e31b2530-812b-4e04-a3bd-a089bde1de95",
} = process.env;

export class StrapiDataSync extends constructs.Construct {
  private readonly id: string;
  private readonly apiGatewayApi: apiGateway.RestApi;
  private readonly snsTopic: sns.Topic;
  private readonly sqsQueue: sqs.Queue;
  private readonly sqsLambda: lambda.IFunction;
  private readonly syncLambda: lambda.IFunction;

  backendIdentifier: BackendIdentifier;

  constructor(scope: constructs.Construct, id: string) {
    super(scope, id);
    this.id = id;

    // Set the backend identifier to resolve secrets
    this.backendIdentifier = getBackendIdentifier(this);
    // Initialize SQS resources including a dead letter queue
    this.sqsQueue = this.createSqsResources();
    // Setup an SNS topic and subscribe the SQS queue to it
    this.snsTopic = this.createSnsTopic();
    // Create an API Gateway to handle incoming requests
    this.apiGatewayApi = this.createApiGateway();
    // Instantiate the Lambda function that processes messages from the SQS queue
    this.sqsLambda = this.createSqsLambda();
    // Instantiate the Lambda function that is triggered directly by the API Gateway
    this.syncLambda = this.createSyncLambda();
    // Setup API Gateway integration with the SNS topic
    this.setupApiGatewaySnsIntegration();
    // Setup API Gateway integration with the Sync Lambda
    this.setupApiGatewaySyncLambdaIntegration();
  }

  // Create SQS resources including a dead letter queue for handling message processing failures
  private createSqsResources(): sqs.Queue {
    // Define the SQS Dead Letter Queue
    const deadLetterQueue = new sqs.Queue(this, `${this.id}DeadLetterQueue`, {
      queueName: this.createName("dead-letter-queue"),
      retentionPeriod: cdk.Duration.days(7),
    });

    // Define the SQS Queue
    return new sqs.Queue(this, `${this.id}Queue`, {
      queueName: this.createName("queue"),
      visibilityTimeout: cdk.Duration.seconds(120),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: deadLetterQueue,
      },
    });
  }

  // Setup an SNS topic and subscribe the SQS queue to it for decoupled message processing
  private createSnsTopic(): sns.Topic {
    // Define the SNS Topic
    const topic = new sns.Topic(this, `${this.id}Topic`, {
      topicName: this.createName("topic"),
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
  private createApiGateway(): apiGateway.RestApi {
    // Define the API Gateway
    const api = new apiGateway.RestApi(this, `${this.id}Api`, {
      restApiName: this.createName("api"),
    });

    // Add an API Key
    const apiKey = new apiGateway.ApiKey(this, `${this.id}ApiKey`, {
      apiKeyName: this.createName("api-key"),
    });

    // Create a usage plan
    const usagePlan = new apiGateway.UsagePlan(this, `${this.id}UsagePlan`, {
      name: this.createName("usage-plan"),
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

  // Create a Lambda function to process SQS messages, using a role with specific permissions
  private createSqsLambda(): lambda.IFunction {
    // Define the IAM role for sqs lambda
    const role = this.createLambdaRole(`${this.id}SqsLambdaRole`, {
      // roleName: lambdaStrapiSyncRole,
      roleName: this.createName("sqs-role"),
      appsyncApiId: NIMBUS_APPSYNC_API_ID,
    });

    // Define the Lambda function that listens to SQS Events
    const nodeLambda = new nodeJsLambda.NodejsFunction(
      this,
      `${this.id}SqsLambda`,
      {
        entry: url.fileURLToPath(
          new URL("lambdas/sqs-lambda.ts", import.meta.url),
        ),
        environment: {
          STRAPI_URL,
          STRAPI_API_KEY,
          APPSYNC_APP_ID: NIMBUS_APPSYNC_API_ID,
          APPSYNC_ENDPOINT: NIMBUS_APPSYNC_ENDPOINT,
          UUID_NAMESPACE,
        },
        runtime: lambda.Runtime.NODEJS_20_X,
        timeout: cdk.Duration.seconds(120),
        role,
        functionName: this.createName("sqs-lambda"),
      },
    );

    // Trigger Lambda from SQS messages
    nodeLambda.addEventSource(
      new lambdaEventSources.SqsEventSource(this.sqsQueue, {
        batchSize: 1,
      }),
    );

    return nodeLambda;
  }

  // Setup another Lambda function to be directly triggered by the API Gateway for specific tasks
  private createSyncLambda(): lambda.IFunction {
    // Define the IAM role for sync lambda
    const role = this.createLambdaRole(`${this.id}SyncLambdaRole`, {
      snsPublish: true,
      roleName: this.createName("sync-role"),
    });

    // Define the Lambda function that listens to sync collection requests and publishing to sns topic
    return new nodeJsLambda.NodejsFunction(this, `${this.id}SyncLambda`, {
      entry: url.fileURLToPath(
        new URL("lambdas/sync-lambda.ts", import.meta.url),
      ),
      environment: {
        STRAPI_URL,
        STRAPI_API_KEY,
        APPSYNC_APP_ID: NIMBUS_APPSYNC_API_ID,
        APPSYNC_ENDPOINT: NIMBUS_APPSYNC_ENDPOINT,
        UUID_NAMESPACE,
        SNS_TOPIC_ARN: this.snsTopic.topicArn,
      },
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(120),
      role,
      functionName: this.createName("sync-lambda"),
    });
  }

  // Utility method to create an IAM Role for Lambda functions with optional SNS publish permissions
  private createLambdaRole(
    id: string,
    {
      roleName,
      snsPublish,
      appsyncApiId,
    }: { snsPublish?: boolean; roleName?: string; appsyncApiId?: string } = {},
  ): iam.Role {
    const role = new iam.Role(this, id, {
      assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
      roleName,
    });

    // Add basic lambda execution policy statement to lambda role
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        "service-role/AWSLambdaBasicExecutionRole",
      ),
    );

    if (appsyncApiId) {
      // Add appsync policy statement to lambda role
      role.addToPolicy(
        // Define the policy statement for appsync
        new iam.PolicyStatement({
          actions: ["appsync:GraphQL"],
          resources: [
            `arn:aws:appsync:${process.env.AWS_REGION}:${process.env.CDK_DEFAULT_ACCOUNT}:apis/${appsyncApiId}/*`,
          ],
        }),
      );
    }

    if (snsPublish) {
      // Add sns publish policy statement to lambda role
      role.addToPolicy(
        // Define the policy statement for sns publishing
        new iam.PolicyStatement({
          actions: ["sns:Publish"],
          resources: [this.snsTopic.topicArn],
        }),
      );
    }

    return role;
  }

  // Method to setup API Gateway integration with the SNS topic
  private setupApiGatewaySnsIntegration(): void {
    // Define an API Gateway role with permissions to publish to SNS
    const role = new iam.Role(this, `${this.id}SnsApiGatewayRole`, {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
      roleName: this.createName("api-sns"),
    });
    this.snsTopic.grantPublish(role);

    // Setup the API Gateway integration with the SNS topic
    const snsIntegration = new apiGateway.AwsIntegration({
      service: "sns",
      integrationHttpMethod: "POST",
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
  private setupApiGatewaySyncLambdaIntegration(): void {
    // Define the resource with a path parameter for the collection name
    const apiGatewayStrapiSyncResource =
      this.apiGatewayApi.root.addResource("sync");

    // Configure the POST method to trigger the Sync Lambda
    apiGatewayStrapiSyncResource.addMethod(
      "POST",
      new apiGateway.LambdaIntegration(this.syncLambda),
      {
        apiKeyRequired: true, // Set to true if you require an API key for this endpoint
      },
    );
  }

  // Method to create unique name for services
  private createName(serviceName: string) {
    return `amplify-strapi-data-sync-${this.backendIdentifier.name}-${this.backendIdentifier.type}-${serviceName}`;
  }
}
