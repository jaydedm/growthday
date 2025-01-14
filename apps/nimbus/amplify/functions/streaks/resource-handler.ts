import * as cdk from 'aws-cdk-lib';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';
import { ITable } from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as constructs from 'constructs';
import { getResourceName } from '../../utils/get-resource-name';

/**
 * Properties for the StreakHandlerResource construct.
 */
export type StreakHandlerResourceProps = {
  // Source table for the events - used for iam role
  sourceTable?: cdk.aws_dynamodb.ITable;
  // GraphQL url of the application - passed as environment variable to lambda
  graphqlUrl: string;
  // Lambda handler code
  handlerUrl: string;
  // Graphql API of the backend stack - used to grant access to required
  // queries and mutations
  graphqlApi: IGraphqlApi;
  // Environment variables to add to the Lambda's environment
  environmentVars?: Record<string, string>;
  // Appsync query and mutation names this lambda should have access to
  allowedQueries?: string[];
  allowedMutations?: string[];
};

/**
 * A CDK construct that sets up a Lambda function to handle streak and leaderboard updates.
 * Creates the Lambda function, sets up the necessary IAM role permissions, and configures
 * event sources such as DynamoDB streams.
 */
export class StreakHandlerResource extends constructs.Construct {
  private readonly id: string;

  // Expose lambda resource
  readonly handler: lambda.IFunction;

  constructor(
    scope: constructs.Construct,
    id: string,
    props: StreakHandlerResourceProps
  ) {
    super(scope, id);
    this.id = id;

    this.handler = this.createStreakHandlerResource(
      props.graphqlUrl,
      props.handlerUrl,
      props.environmentVars
    );

    this.addGraphqlApiPermissions(
      props.graphqlApi,
      props.allowedQueries,
      props.allowedMutations
    );

    if (props.sourceTable) {
      this.addRolePolicy(props.sourceTable);
      this.addDynamoEventSource(props.sourceTable);
    }
  }

  /**
   * Creates the Lambda function for handling streak & leaderboard updates.
   *
   * @param graphqlUrl - The GraphQL API URL to be used as an environment variable.
   * @param handlerUrl - The path to the Lambda function code.
   * @param environmentVars - Additional environment variables for the Lambda function.
   * @returns The created Lambda function.
   */
  createStreakHandlerResource(
    graphqlUrl: string,
    handlerUrl: string,
    environmentVars: Record<string, string> = {}
  ): lambda.IFunction {
    // Define the Lambda function
    return new nodeJsLambda.NodejsFunction(this, this.id, {
      entry: handlerUrl,
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(120),
      memorySize: 2048,
      functionName: getResourceName(this.id),
      environment: {
        LOG_LEVEL: 'INFO',
        DATA_GRAPHQL_ENDPOINT: graphqlUrl,
        ...environmentVars
      }
    });
  }

  /**
   * Adds a DynamoDB event source to the Lambda function.
   *
   * @param table - The DynamoDB table to use as the event source.
   */
  addDynamoEventSource(table: ITable) {
    this.handler.addEventSource(
      new lambdaEventSources.DynamoEventSource(table, {
        startingPosition: lambda.StartingPosition.LATEST,
        batchSize: 100,
        maxBatchingWindow: cdk.Duration.seconds(10),
        bisectBatchOnError: true,
        retryAttempts: 10
      })
    );
  }

  /**
   * Adds the necessary IAM role policy to allow the Lambda function to read from DynamoDB streams.
   *
   * @param table - The DynamoDB table that the Lambda function needs access to.
   */
  addRolePolicy(table: ITable) {
    this.handler.addToRolePolicy(
      new iam.PolicyStatement({
        actions: [
          'dynamodb:DescribeStream',
          'dynamodb:GetRecords',
          'dynamodb:GetShardIterator',
          'dynamodb:ListStreams'
        ],
        resources: [table.tableArn]
      })
    );
  }

  /**
   * Grants the Lambda function permissions to access specified AppSync queries and mutations.
   *
   * @param graphqlApi - The AppSync GraphQL API to grant access to.
   * @param allowedQueries - A list of query names the Lambda function should be allowed to execute.
   * @param allowedMutations - A list of mutation names the Lambda function should be allowed to execute.
   */
  addGraphqlApiPermissions(
    graphqlApi: IGraphqlApi,
    allowedQueries?: string[],
    allowedMutations?: string[]
  ) {
    if (this.handler.role) {
      // Grant permissions for GraphQL queries and mutations
      if (allowedQueries?.length) {
        graphqlApi.grantQuery(this.handler.role, ...allowedQueries);
      }
      if (allowedMutations?.length) {
        graphqlApi.grantMutation(this.handler.role, ...allowedMutations);
      }
    }
  }
}
