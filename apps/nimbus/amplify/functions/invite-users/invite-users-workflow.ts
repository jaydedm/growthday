import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as stepfunctions_tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import url from 'node:url';
import { Backend } from '../../backend';
import { DefinitionBody } from 'aws-cdk-lib/aws-stepfunctions';
import { overrideParameterStorePermissions } from '../../utils/override-parameter-store-permissions';

export class InviteUserWorkflow {
  private stack: cdk.Stack;
  constructor(private backend: Backend) {
    this.stack = backend.createStack('InviteUsers');
  }

  // Choice step: Check if user exists
  private checkUserExistsStep() {
    const userPool = this.backend.auth.resources.userPool;

    const checkUserExists = new nodeJsLambda.NodejsFunction(
      this.stack,
      'CheckUserExistsHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: url.fileURLToPath(
          new URL('handlers/check-user-exists.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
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
          resultPath: '$.checkUserExistsError'
        }
      );
  }

  // Create new user - Step 1: Create user account
  private createUserStep() {
    const userPool = this.backend.auth.resources.userPool;
    const createUser = new nodeJsLambda.NodejsFunction(
      this.stack,
      'CreateUserHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: url.fileURLToPath(
          new URL('handlers/create-user.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          USER_POOL_ID: userPool.userPoolId
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    overrideParameterStorePermissions(createUser);

    userPool.grant(
      createUser,
      'cognito-idp:AdminCreateUser',
      'cognito-idp:AdminSetUserPassword',
      'cognito-idp:AdminAddUserToGroup'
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
          resultPath: '$.createUserError'
        }
      );
  }

  // Create new user - Step 2: Send email with invite link
  private createInviteEmailStep() {
    const sendEmailHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'SendEmailHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: url.fileURLToPath(
          new URL('handlers/send-invite-email.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          APP_ID: '120c65a0-9a91-4caf-904b-3bd1a896bd00',
          EMAIL_TEMPLATE_ID: '8259948d-a29d-47ca-a55d-ca96ff3e2fff',
          EMAIL_FROM: 'strivers@strivers.growthday.com'
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    return new stepfunctions_tasks.LambdaInvoke(this.stack, 'SendEmailTask', {
      lambdaFunction: sendEmailHandler,
      inputPath: '$.userResult.payload',
      resultPath: '$.sendEmailResult',
      resultSelector: { 'payload.$': '$.Payload' }
    })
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
          resultPath: '$.sendEmailError'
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
        entry: url.fileURLToPath(
          new URL('handlers/send-info-email.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          APP_ID: '120c65a0-9a91-4caf-904b-3bd1a896bd00',
          EMAIL_TEMPLATE_ID: 'info-email-template-id', // Replace with actual template ID
          EMAIL_FROM: 'strivers@strivers.growthday.com'
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'SendInfoEmailTask',
      {
        lambdaFunction: sendInfoEmailHandler,
        inputPath: '$.checkUserResult.payload',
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
          resultPath: '$.sendInfoEmailError'
        }
      );
  }

  public createWorkflow() {
    const checkUserExistsTask = this.checkUserExistsStep();
    const createUserTask = this.createUserStep();
    const inviteEmailTask = this.createInviteEmailStep();
    const informationEmailTask = this.createInformationEmailStep();

    const userExistsChoice = new stepfunctions.Choice(
      this.stack,
      'UserExistsChoice'
    )
      .when(
        stepfunctions.Condition.booleanEquals(
          '$.checkUserResult.payload.userExists',
          true
        ),
        informationEmailTask
      )
      .otherwise(createUserTask.next(inviteEmailTask));

    const processUser = new stepfunctions.Pass(this.stack, 'ProcessUser', {
      parameters: {
        'user.$': '$.user'
      }
    })
      .next(checkUserExistsTask)
      .next(userExistsChoice);

    const mapState = new stepfunctions.Map(this.stack, 'MapUsers', {
      inputPath: '$',
      itemsPath: '$.userList',
      parameters: {
        'user.$': '$$.Map.Item.Value'
      },
      resultPath: '$.mapResults'
    }).itemProcessor(processUser);

    return new stepfunctions.StateMachine(
      this.stack,
      'InviteUsersStateMachine',
      {
        definitionBody: DefinitionBody.fromChainable(mapState),
        timeout: cdk.Duration.minutes(5)
      }
    );
  }
}

export function createInviteUsersWorkflow(backend: Backend) {
  const inviteUserWorkflow = new InviteUserWorkflow(backend);
  inviteUserWorkflow.createWorkflow();
}
