import * as cdk from 'aws-cdk-lib';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as constructs from 'constructs';
import { getResourceName } from '../../utils/get-resource-name';

/**
 * Properties for the SocialProofHandler construct.
 */
export type SocialProofHandlerProps = {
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
  environmentVars: { [key: string]: string } | undefined;
};

/**
 * A CDK construct that sets up a Lambda function to handle social proof updates.
 * Creates the lambda resource and adds the relevant permissions by creating a
 * role for this lambda
 */
export class SocialProofHandler extends constructs.Construct {
  private readonly id: string;
  // Expose lambda resource
  readonly handler: lambda.IFunction;

  constructor(
    scope: constructs.Construct,
    id: string,
    props: SocialProofHandlerProps
  ) {
    super(scope, id);
    this.id = id;

    // Create the Lambda function for updating social proof
    this.handler = this.createUpdateSocialProofHandler(props);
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
   * Creates the Lambda function for updating social proof.
   * @param props - The properties required to create the Lambda function.
   * @returns The created Lambda function.
   */
  createUpdateSocialProofHandler({
    graphqlUrl,
    handlerUrl,
    graphqlApi,
    sourceTable,
    environmentVars
  }: SocialProofHandlerProps): lambda.IFunction {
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
    graphqlApi.grantQuery(role, 'getSocialProof', 'getComment', 'getMeetup');
    graphqlApi.grantMutation(
      role,
      'createSocialProof',
      'updateSocialProof',
      'updateComment',
      'updateMeetup'
    );

    // Define the Lambda function
    return new nodeJsLambda.NodejsFunction(this, this.id, {
      entry: handlerUrl,
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(120),
      memorySize: 2048,
      role,
      functionName: this.createName(this.id),
      environment: {
        ...environmentVars,
        DATA_GRAPHQL_ENDPOINT: graphqlUrl
      }
    });
  }
}
