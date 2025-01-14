import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as stepfunctions_tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import url from 'node:url';
import { Backend } from '../../backend';
import { getResourceName } from '../../utils/get-resource-name';
import { overrideParameterStorePermissions } from '../../utils/override-parameter-store-permissions';
import { postSignupWorkerQueueId } from '../auth/post-signup-worker/overrides';

/*
InviteUserWorkflow Flow Diagram:

                       +------------------------+
                       |   Start Invitation     |
                       +------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |     Check if User Exists       |
                  +--------------------------------+
                                  |
                  +----------------+----------------+
                  |                                 |
            User Exists                       User Doesn't Exist
                  |                                 |
                  v                                 v
    +---------------------------+     +---------------------------+
    | Send Info Email (Optional)|     |     Create User Account   |
    +---------------------------+     +---------------------------+
                  |                                 |
                  |                                 v
                  |               +----------------------------------+
                  |               | Send Invite Email (Optional)     |
                  |               +----------------------------------+
                  |                                 |
                  v                                 v
          +----------------+                +----------------+
          |   Next Steps   |                |   Next Steps   |
          +----------------+                +----------------+

Notes:
- The "Send Info Email" step is optional and only executed if provided in the options.
- The "Send Invite Email" step is optional and only executed if provided in the options.
- If the corresponding email step is not provided, the process ends after checking user existence or creating the user account.
*/

/**
 * InviteUserWorkflow Class
 *
 * This class provides a modular and reusable set of steps for user invitation workflows.
 * It is designed to be flexible and can be integrated into various types of workflows
 * that involve existing or new user invitation
 *
 * Key Features:
 * - Modular design: Each step (check user, create user) is implemented as a separate method.
 * - Flexible integration: The core invitation steps can be inserted into any workflow using the getInvitationSteps method.
 * - Optional email steps: Email sending steps can be optionally included or excluded based on the specific workflow needs.
 *
 * Main Components:
 * 1. checkUserExistsStep: Checks if a user already exists in the system.
 * 2. createUserStep: Creates a new user account if the user doesn't exist.
 * 3. getInvitationSteps: Creates a chain of steps with optional emails steps. Also connects to the next steps
 *
 * Usage:
 * The getInvitationSteps method returns a chainable Step Functions workflow that can be
 * inserted into larger workflows. It accepts optional parameters for including or
 * excluding the email sending steps, allowing for customization based on specific needs.
 *
 * Example usage in a workflow:
 *
 * const inviteUserWorkflow = new InviteUserWorkflow(backend);
 * const invitationSteps = inviteUserWorkflow.getInvitationSteps({
 *   sendInviteEmail: customInviteEmailStep,
 *   sendInfoEmail: customInfoEmailStep,
 *   nextStep: someNextStepChain
 * });
 *
 * // Insert invitationSteps into your larger workflow
 * const fullWorkflow = someInitialStep
 *   .next(invitationSteps)
 *
 * This design allows for easy reuse and integration of the invitation logic
 * across different workflows within the application.
 */
export class InviteUserWorkflow {
  public stack: cdk.Stack;

  constructor(
    protected backend: Backend,
    stack?: cdk.Stack
  ) {
    this.stack = stack || backend.createStack('InviteUsers');
  }

  // Choice step: Check if user exists
  private checkUserExistsStep() {
    const userPool = this.backend.auth.resources.userPool;

    const checkUserExists = new nodeJsLambda.NodejsFunction(
      this.stack,
      'CheckUserExistsHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('handlers/check-user-exists.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
          USER_POOL_ID: userPool.userPoolId
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    userPool.grant(checkUserExists, 'cognito-idp:ListUsers');

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'CheckUserExistsTask',
      {
        lambdaFunction: checkUserExists,
        inputPath: '$.user',
        resultPath: '$.checkUserResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'CheckUserExistsError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Failed to check if user exists'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  // Create new user - Step 1: Create user account
  private createUserStep() {
    const userPool = this.backend.auth.resources.userPool;
    // Get the SQS queue reference
    const postSignupWorkerQueue = sqs.Queue.fromQueueAttributes(
      this.backend.stack,
      `InviteUsersPostSignupWorkerQueue-${this.stack.stackName}`,
      {
        queueName: getResourceName(postSignupWorkerQueueId),
        queueArn: this.backend.stack.formatArn({
          service: 'sqs',
          resource: getResourceName(postSignupWorkerQueueId)
        })
      }
    );

    const createUser = new nodeJsLambda.NodejsFunction(
      this.stack,
      'CreateUserHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        entry: url.fileURLToPath(
          new URL('handlers/create-user.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
          USER_POOL_ID: userPool.userPoolId,
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl,
          SQS_QUEUE_URL: postSignupWorkerQueue.queueUrl
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    postSignupWorkerQueue.grantSendMessages(createUser);

    this.backend.data.resources.graphqlApi.grantQuery(createUser);
    this.backend.data.resources.graphqlApi.grantMutation(createUser);
    overrideParameterStorePermissions(createUser);

    userPool.grant(
      createUser,
      'cognito-idp:AdminCreateUser',
      'cognito-idp:AdminSetUserPassword',
      'cognito-idp:AdminAddUserToGroup',
      'cognito-idp:AdminUpdateUserAttributes'
    );

    // Define user creation Lambda task
    return new stepfunctions_tasks.LambdaInvoke(this.stack, 'CreateUserTask', {
      lambdaFunction: createUser,
      inputPath: '$.user',
      resultPath: '$.userResult',
      resultSelector: { 'payload.$': '$.Payload' }
    })
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'CreateUserError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'User creation failed'
          })
        }),
        {
          resultPath: '$.error'
        }
      );
  }

  public getInvitationSteps(
    options: {
      sendInviteEmail?: stepfunctions.IChainable;
      sendInfoEmail?: stepfunctions.IChainable;
      nextStep?: stepfunctions.IChainable;
    } = {}
  ): stepfunctions.Chain {
    const checkUserExistsTask = this.checkUserExistsStep();
    const createUserTask = this.createUserStep();

    const userExistsChoice = new stepfunctions.Choice(
      this.stack,
      'UserExistsChoice'
    );

    const finalStep =
      options.nextStep ||
      new stepfunctions.Succeed(this.stack, 'InvitationProcessComplete');

    if (options.sendInfoEmail) {
      userExistsChoice.when(
        stepfunctions.Condition.booleanEquals(
          '$.checkUserResult.payload.userExists',
          true
        ),
        stepfunctions.Chain.start(options.sendInfoEmail).next(finalStep)
      );
    } else {
      userExistsChoice.when(
        stepfunctions.Condition.booleanEquals(
          '$.checkUserResult.payload.userExists',
          true
        ),
        finalStep
      );
    }

    if (options.sendInviteEmail) {
      userExistsChoice.otherwise(
        stepfunctions.Chain.start(createUserTask)
          .next(options.sendInviteEmail)
          .next(finalStep)
      );
    } else {
      userExistsChoice.otherwise(createUserTask.next(finalStep));
    }

    return checkUserExistsTask.next(userExistsChoice);
  }
}
