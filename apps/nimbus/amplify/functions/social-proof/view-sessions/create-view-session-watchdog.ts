import * as cdk from 'aws-cdk-lib';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as constructs from 'constructs';
import url from 'node:url';
import { getResourceName } from '../../../utils/get-resource-name';
import { getParamStoreName } from '../../../utils/parameter-store';

export class ViewSessionWatchdogHandler extends constructs.Construct {
  readonly handler: lambda.IFunction;
  readonly rule: cdk.aws_events.Rule;
  readonly paramStore: cdk.aws_ssm.StringParameter;

  constructor(
    scope: constructs.Construct,
    id: string,
    graphqlUrl: string,
    graphqlApi: IGraphqlApi
  ) {
    super(scope, id);

    const role = new iam.Role(this, `${id}Role`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: getResourceName(`${id}Role`)
    });

    // Add basic Lambda execution policy to the role
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName(
        'service-role/AWSLambdaBasicExecutionRole'
      )
    );

    // Add policy statement for accessing the scheduler
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['events:DescribeRule', 'events:PutRule'],
        resources: ['*']
      })
    );

    // Grant permissions for GraphQL queries and mutations
    graphqlApi.grantQuery(role, 'listActiveViewSessions');
    graphqlApi.grantMutation(role, 'deleteActiveViewSession');

    const paramStoreName = getParamStoreName(
      'scheduled-events',
      'ViewSessionScheduler'
    );

    this.handler = new nodeJsLambda.NodejsFunction(this, id, {
      entry: url.fileURLToPath(
        new URL('view-session-watchdog-handler.ts', import.meta.url)
      ),
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 2048,
      timeout: cdk.Duration.seconds(120),
      role,
      functionName: getResourceName(id),
      environment: {
        SCHEDULER_PARAM_NAME: paramStoreName,
        DATA_GRAPHQL_ENDPOINT: graphqlUrl
      }
    });

    this.rule = new events.Rule(this, 'ViewSessionSchedulerRule', {
      schedule: events.Schedule.rate(cdk.Duration.minutes(1)),
      targets: [new targets.LambdaFunction(this.handler)]
    });

    this.handler.addPermission('InvokePermission', {
      principal: new iam.ServicePrincipal('events.amazonaws.com'),
      action: 'lambda:InvokeFunction',
      sourceArn: this.rule.ruleArn
    });
    // Define table ARN as SSM Parameter
    this.paramStore = new ssm.StringParameter(
      this,
      `ViewSessionSchedulerRuleName`,
      {
        parameterName: paramStoreName,
        simpleName: false,
        stringValue: this.rule.ruleName,
        description: `ViewSessionSchedulerRule Name`,
        tier: ssm.ParameterTier.STANDARD
      }
    );
  }
}
