import * as constructs from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as cdk from 'aws-cdk-lib';
import { getResourceName } from '../../../utils/get-resource-name';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';
import url from 'node:url';

/**
 * Properties for the CommentLikeHandler construct.
 */
export type CommentLikesCountHandlerProps = {
  // Source table for the events - used for iam role
  sourceTable: cdk.aws_dynamodb.ITable;
  // GraphQL url of the application - passed as environment variable to lambda
  graphqlUrl: string;
  // Graphql API of the backend stack - used to grant access to required
  // queries and mutations
  graphqlApi: IGraphqlApi;
};

/**
 * A CDK construct that sets up a Lambda function to handle comment likes count updates.
 * Creates the lambda resource and adds the relevant permissions by creating a
 * role for this lambda
 */
export class CommentLikesCountHandler extends constructs.Construct {
  private readonly id: string;
  // Expose lambda resource
  readonly handler: lambda.IFunction;

  constructor(
    scope: constructs.Construct,
    id: string,
    props: CommentLikesCountHandlerProps
  ) {
    super(scope, id);
    this.id = id;

    // Create the Lambda function for updating social proof
    this.handler = this.createUpdateCommentLikesCountHandler(props);
  }

  /**
   * Creates a unique name for services.
   * @param serviceName - The base name of the service.
   * @returns The unique resource name.
   */
  createName(serviceName: string) {
    return getResourceName(serviceName);
  }

  /**
   * Creates the Lambda function for updating comment likes count.
   * @param props - The properties required to create the Lambda function.
   * @returns The created Lambda function.
   */
  createUpdateCommentLikesCountHandler({
    graphqlUrl,
    graphqlApi,
    sourceTable
  }: CommentLikesCountHandlerProps): lambda.IFunction {
    // Define the IAM role for the Lambda function
    const role = new iam.Role(this, `${this.id}Role`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: this.createName(`${this.id}Role`)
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
    graphqlApi.grantQuery(role, 'getComment');
    graphqlApi.grantMutation(role, 'updateComment');

    // Define the Lambda function
    return new nodeJsLambda.NodejsFunction(this, this.id, {
      entry: url.fileURLToPath(new URL('handler.ts', import.meta.url)),
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(120),
      role,
      functionName: this.createName(this.id),
      environment: {
        GRAPHQL_URL: graphqlUrl
      }
    });
  }
}
