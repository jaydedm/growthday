import * as constructs from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as cdk from 'aws-cdk-lib';
import { getResourceName } from '../../utils/get-resource-name';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';

/**
 * Properties for the StreakHandlerResource construct.
 */
export type StreakHandlerResourceProps = {
  // Source table for the events - used for iam role
  sourceTable: cdk.aws_dynamodb.ITable;
  // GraphQL url of the application - passed as environment variable to lambda
  graphqlUrl: string;
  // Lambda handler code
  handlerUrl: string;
  // Graphql API of the backend stack - used to grant access to required
  // queries and mutations
  graphqlApi: IGraphqlApi;
  // Environment variables to add to the Lambda's environment
  environmentVars?: { [key: string]: string };
  // Appsync query and mutation names this lambda should have access to
  allowedQueries?: string[];
  allowedMutations?: string[];
};

/**
 * A CDK construct that sets up a Lambda function to handle streak updates.
 * Creates the lambda resource and adds the relevant permissions by creating a
 * role for this lambda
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

    this.handler = this.createUpdateStreakHandlerResource(props);
  }

  /**
   * Creates the Lambda function for handling streak updates
   * @param props - The properties required to create the Lambda function.
   * @returns The created Lambda function.
   */
  createUpdateStreakHandlerResource({
    graphqlUrl,
    handlerUrl,
    graphqlApi,
    sourceTable,
    environmentVars = {},
    allowedQueries,
    allowedMutations
  }: StreakHandlerResourceProps): lambda.IFunction {
    // Define the IAM role for the Lambda function
    const role = new iam.Role(this, `${this.id}Role`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: getResourceName(`${this.id}Role`)
    });

    // Add basic Lambda execution policy to the role
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        'service-role/AWSLambdaBasicExecutionRole'
      )
    );

    // Add policy statement for reading DynamoDB streams
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'dynamodb:DescribeStream',
          'dynamodb:GetRecords',
          'dynamodb:GetShardIterator',
          'dynamodb:ListStreams'
        ],
        resources: [sourceTable.tableArn]
      })
    );

    // Grant permissions for GraphQL queries and mutations
    if (allowedQueries?.length) {
      graphqlApi.grantQuery(role, ...allowedQueries);
    }
    if (allowedMutations?.length) {
      graphqlApi.grantMutation(role, ...allowedMutations);
    }

    // Define the Lambda function
    return new nodeJsLambda.NodejsFunction(this, this.id, {
      entry: handlerUrl,
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(120),
      role,
      functionName: getResourceName(this.id),
      environment: {
        LOG_LEVEL: 'INFO',
        ...environmentVars,
        DATA_GRAPHQL_ENDPOINT: graphqlUrl
      }
    });
  }
}
