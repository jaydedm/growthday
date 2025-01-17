import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import { DefinitionBody } from 'aws-cdk-lib/aws-stepfunctions';
import * as stepfunctions_tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as cr from 'aws-cdk-lib/custom-resources';
import url from 'node:url';
import type { Backend } from '../../../backend';
import { getResourceName } from '../../../utils/get-resource-name';
import { overrideParameterStorePermissions } from '../../../utils/override-parameter-store-permissions';
import { InviteUserWorkflow } from '../invite-users-workflow';

export type TeamInviteWorkflowInput = {
  members: Array<{
    firstName: string;
    lastName: string;
    email: string;
  }>;
  owner: string;
  teamId: string;
};

/*
Flow Diagram:

[Start]
   |
   v
[Check Team Status]
   |
   v
[Map Members]
   |
   | (For each member)
   |    |
   |    v
   | [Map Input for Invitation]
   |    |
   |    v
   | [Invitation Steps]
   |    |
   |    v
   | [Add Team Member]
   |
   v
[Update Team Seats]
   |
   v
[End]

Notes:
"Invitation Steps" includes sending either an information email (for existing users)
   or an invite email (for new users).
*/

/**
 * TeamsInviteWorkflow Class
 *
 * This class extends the InviteUserWorkflow to create a specialized workflow for inviting members to a team.
 *
 * Key components and functionality:
 * 1. Check Team Status: Verifies the team's current state and available seats.
 * 2. Map Members: Processes each team member invitation individually.
 * 3. Invitation Process: Handles sending appropriate emails (info or invite) to each member.
 * 4. Add Team Member: Adds the invited member to the team.
 * 5. Update Team Seats: Updates the team's seat count after processing all invitations.
 *
 * The workflow is implemented as an AWS Step Functions state machine, with each major step
 * corresponding to a Lambda function invocation. Error handling and retries are implemented
 * at individual step levels.
 *
 * The class provides methods to create each step of the workflow, as well as the main
 * createWorkflow method that assembles all steps into the complete state machine.
 *
 * Note: This implementation relies on external Lambda functions and GraphQL mutations
 * which should be implemented separately.
 *
 * @extends InviteUserWorkflow
 */
export class TeamsInviteWorkflow extends InviteUserWorkflow {
  constructor(backend: Backend) {
    const stack = backend.createStack('TeamsInvite');
    super(backend, stack);
  }

  private createCheckTeamStatusStep() {
    const checkTeamStatusHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'CheckTeamStatusHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('./handlers/check-team-status.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    this.backend.data.resources.graphqlApi.grantQuery(
      checkTeamStatusHandler,
      'getTeam'
    );

    this.backend.data.resources.graphqlApi.grantMutation(
      checkTeamStatusHandler,
      'updateTeam'
    );

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'CheckTeamStatusTask',
      {
        lambdaFunction: checkTeamStatusHandler,
        inputPath: '$',
        resultPath: '$.checkTeamStatusResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'CheckTeamSeatsError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Team seats check failed'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  // For existing user - Send email explaining they have access to entitlements
  private createInformationEmailStep() {
    const sendInfoEmailHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'SendInfoEmailHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('handlers/send-info-email.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          STATSIG_SERVER_SECRET_KEY:
            process.env.STATSIG_SERVER_SECRET_KEY ?? '',
          ENVIRONMENT: process.env.ENVIRONMENT || 'prod',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
          USER_POOL_ID: this.backend.auth.resources.userPool.userPoolId
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    overrideParameterStorePermissions(sendInfoEmailHandler);

    this.backend.auth.resources.userPool.grant(
      sendInfoEmailHandler,
      'cognito-idp:AdminGetUser'
    );

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'SendInfoEmailTask',
      {
        lambdaFunction: sendInfoEmailHandler,
        inputPath: '$',
        resultPath: '$.sendInfoEmailResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'SendInfoEmailError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Information email sending failed'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  // Create new user - Send email with invite link
  private createInviteEmailStep() {
    const sendEmailHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'SendInviteEmailHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('handlers/send-invite-email.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          STATSIG_SERVER_SECRET_KEY:
            process.env.STATSIG_SERVER_SECRET_KEY ?? '',
          ENVIRONMENT: process.env.ENVIRONMENT || 'prod',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    overrideParameterStorePermissions(sendEmailHandler);

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'SendInviteEmailTask',
      {
        lambdaFunction: sendEmailHandler,
        inputPath: '$.userResult.payload',
        resultPath: '$.sendEmailResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'SendEmailError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Email sending failed'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  private createAddTeamMemberStep() {
    const addTeamMemberHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'AddTeamMemberHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('./handlers/add-team-member.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    // Grant permissions to the Lambda to interact with AppSync
    this.backend.data.resources.graphqlApi.grantMutation(addTeamMemberHandler);

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'AddTeamMemberTask',
      {
        lambdaFunction: addTeamMemberHandler,
        inputPath: '$',
        resultPath: '$.addTeamMemberResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'AddTeamMemberError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Failed to add team member'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  private createGrantEntitlementStep() {
    const grantEntitlementHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'GrantEntitlementHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('./handlers/grant-entitlement.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl,
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    // Grant permissions to the Lambda to interact with AppSync
    this.backend.data.resources.graphqlApi.grantQuery(grantEntitlementHandler);

    overrideParameterStorePermissions(grantEntitlementHandler);

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'GrantEntitlementTask',
      {
        lambdaFunction: grantEntitlementHandler,
        inputPath: '$',
        resultPath: '$.grantEntitlementResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'GrantEntitlementError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Failed to grant entitlement to the user'
          })
        }),
        {
          resultPath: '$.grantEntitlementError'
        }
      );
  }

  private createUpdateTeamSeatsStep() {
    const updateTeamSeatsHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'UpdateTeamSeatsHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('./handlers/update-team-seats.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    this.backend.data.resources.graphqlApi.grantQuery(
      updateTeamSeatsHandler,
      'getTeam'
    );

    this.backend.data.resources.graphqlApi.grantMutation(
      updateTeamSeatsHandler,
      'updateTeam'
    );

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'UpdateTeamSeatsTask',
      {
        lambdaFunction: updateTeamSeatsHandler,
        inputPath: '$',
        resultPath: '$.updateTeamSeatsResult',
        payloadResponseOnly: true
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'UpdateTeamSeatsError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Failed to update team seats'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  public createWorkflow() {
    const checkTeamStatusTask = this.createCheckTeamStatusStep();
    const addTeamMemberTask = this.createAddTeamMemberStep();
    const grantEntitlementTask = this.createGrantEntitlementStep();

    // Emails steps, and next steps provided
    const invitationSteps = this.getInvitationSteps({
      sendInfoEmail: this.createInformationEmailStep(),
      sendInviteEmail: this.createInviteEmailStep(),
      nextStep: addTeamMemberTask.next(grantEntitlementTask)
    });

    const mapInputForInvitation = new stepfunctions.Pass(
      this.stack,
      'MapInputForInvitation',
      {
        parameters: {
          user: {
            'email.$': '$.member.email',
            'firstName.$': '$.member.firstName',
            'lastName.$': '$.member.lastName'
          },
          'teamId.$': '$.teamId',
          'teamPriceId.$': '$.teamPriceId',
          'adminUsername.$': '$.adminUsername',
          'adminUuid.$': '$.adminUuid'
        }
      }
    );

    const processTeamInvite = new stepfunctions.Pass(
      this.stack,
      'ProcessTeamInvite'
    )
      .next(mapInputForInvitation)
      .next(invitationSteps);

    const updateTeamSeatsTask = this.createUpdateTeamSeatsStep();

    const mapState = new stepfunctions.Map(this.stack, 'MapMembers', {
      inputPath: '$',
      itemsPath: '$.members',
      itemSelector: {
        'member.$': '$$.Map.Item.Value',
        'adminUsername.$': '$.adminUsername',
        'adminUuid.$': '$.adminUuid',
        'teamId.$': '$.teamId',
        'teamPriceId.$': '$.checkTeamStatusResult.payload.teamPriceId'
      },
      resultPath: '$.mapResults'
    }).itemProcessor(processTeamInvite);

    const workflow = checkTeamStatusTask
      .next(mapState)
      .next(updateTeamSeatsTask);

    return new stepfunctions.StateMachine(
      this.stack,
      getResourceName('TeamMemberInviteStateMachine'),
      {
        definitionBody: DefinitionBody.fromChainable(workflow),
        timeout: cdk.Duration.minutes(5)
      }
    );
  }
}

export function createTeamInviteWorkflow(backend: Backend) {
  const teamsInviteWorkflow = new TeamsInviteWorkflow(backend);
  const workflow = teamsInviteWorkflow.createWorkflow();

  const lambdaFunction = backend.inviteTeamMembersHandler.resources.lambda;

  const environment = {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    STATE_MACHINE_ARN: workflow.stateMachineArn,
    USER_POOL_ID: backend.auth.resources.userPool.userPoolId,
    DATA_GRAPHQL_ENDPOINT: backend.data.graphqlUrl
  };

  /*
    To avoid circular dependency loop, a custom resource will update the lambda's permissions and
    environment variables. It is set to deploy after the data and invitation stack
  */

  const now = Date.now();

  // Create a custom resource to update the Lambda function's environment
  const updateLambdaEnv = new cr.AwsCustomResource(
    teamsInviteWorkflow.stack,
    'UpdateLambdaEnvironment',
    {
      onCreate: {
        service: 'Lambda',
        action: 'updateFunctionConfiguration',
        parameters: {
          FunctionName: lambdaFunction.functionName,
          Environment: {
            Variables: environment
          }
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          `${lambdaFunction.functionName}-${now}-Environment`
        )
      },
      onUpdate: {
        service: 'Lambda',
        action: 'updateFunctionConfiguration',
        parameters: {
          FunctionName: lambdaFunction.functionName,
          Environment: {
            Variables: environment
          }
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          `${lambdaFunction.functionName}-${now}-Environment`
        )
      },
      policy: cr.AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['lambda:UpdateFunctionConfiguration'],
          resources: [lambdaFunction.functionArn]
        })
      ])
    }
  );

  // Add a custom resource to update the Lambda's IAM role
  const updateLambdaRole = new cr.AwsCustomResource(
    teamsInviteWorkflow.stack,
    'UpdateLambdaRole',
    {
      onCreate: {
        service: 'IAM',
        action: 'putRolePolicy',
        parameters: {
          RoleName: lambdaFunction.role?.roleName,
          PolicyName: 'AllowSpecificStateMachineExecution',
          PolicyDocument: JSON.stringify({
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: 'states:StartExecution',
                Resource: workflow.stateMachineArn
              }
            ]
          })
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          `${lambdaFunction.role?.roleName}-${now}-StateMachinePolicy`
        )
      },
      onUpdate: {
        service: 'IAM',
        action: 'putRolePolicy',
        parameters: {
          RoleName: lambdaFunction.role?.roleName,
          PolicyName: 'AllowSpecificStateMachineExecution',
          PolicyDocument: JSON.stringify({
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: 'states:StartExecution',
                Resource: workflow.stateMachineArn
              }
            ]
          })
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          `${lambdaFunction.role?.roleName}-${now}-StateMachinePolicy`
        )
      },
      policy: cr.AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['iam:PutRolePolicy'],
          resources: [`${lambdaFunction.role?.roleArn}`]
        })
      ])
    }
  );

  // Ensure the custom resources run after the Lambda and workflow are created
  updateLambdaEnv.node.addDependency(lambdaFunction);
  updateLambdaEnv.node.addDependency(workflow);
  updateLambdaRole.node.addDependency(lambdaFunction);
  updateLambdaRole.node.addDependency(workflow);
}
