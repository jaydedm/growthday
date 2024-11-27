import type { Backend } from '../../../backend';
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as stepfunctions_tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cr from 'aws-cdk-lib/custom-resources';
import { DefinitionBody } from 'aws-cdk-lib/aws-stepfunctions';
import url from 'node:url';
import { InviteUserWorkflow } from '../invite-users-workflow';
import { overrideParameterStorePermissions } from '../../../utils/override-parameter-store-permissions';

export type GiftSubscriptionWorkflowInput = {
  recipients: Array<{
    firstName: string;
    lastName: string;
    email: string;
    stripePriceId: string;
  }>;
  buyerUsername: string;
  buyerFirstName: string;
  buyerLastName: string;
  paymentMethodId: string;
  stripeCustomerId: string;
};

/**
 * Gift Subscription Workflow Flow Diagram:
 *
 * [Start]
 *    |
 *    v
 * [Map Recipients]
 *    |
 *    v
 * For each recipient:
 *    |
 *    v
 * [Process Gift Subscription]
 *    |
 *    v
 * [Purchase Gift Task]
 *    |
 *    v
 * [Map Input For Invitation]
 *    |
 *    v
 * [Handle Invitation Process]
 *    (Includes user check, creation if needed, and appropriate email sending)
 *    |
 *    v
 * [Add Gift Recipient]
 *    |
 *    v
 * [End]
 *
 * Notes:
 * - The workflow starts by mapping over all recipients in the input.
 * - For each recipient, it processes the gift subscription:
 *   1. Purchases the gift
 *   2. Handles the invitation process (checking user existence, creating if needed, sending appropriate email)
 *   3. Adds the gift recipient to the system
 * - The workflow handles errors and retries at various steps
 * - Custom resources are used to update the Lambda function's environment and IAM role
 * - The invitation process is abstracted into a single step, hiding the complexity of user checks and email sending
 */
export class GiftSubscriptionWorkflow extends InviteUserWorkflow {
  constructor(backend: Backend) {
    const stack = backend.createStack('GiftSubscription');
    super(backend, stack);
  }

  private createPaymentStep() {
    const purchaseGiftHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'PurchaseGiftHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: url.fileURLToPath(
          new URL('handlers/purchase-gift.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    overrideParameterStorePermissions(purchaseGiftHandler);

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'PurchaseGiftTask',
      {
        lambdaFunction: purchaseGiftHandler,
        inputPath: '$',
        resultPath: '$.purchaseResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'PurchaseGiftError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Gift purchase failed'
          })
        }),
        {
          resultPath: '$.purchaseGiftError'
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
          EMAIL_FROM: 'strivers@strivers.growthday.com',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    overrideParameterStorePermissions(sendInfoEmailHandler);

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

  // Create new user - Send email with invite link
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
          EMAIL_FROM: 'strivers@strivers.growthday.com',
          POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
          POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
        },
        timeout: cdk.Duration.seconds(20)
      }
    );

    overrideParameterStorePermissions(sendEmailHandler);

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

  private createAddGiftRecipientStep() {
    const addGiftRecipientHandler = new nodeJsLambda.NodejsFunction(
      this.stack,
      'AddGiftRecipientHandler',
      {
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: url.fileURLToPath(
          new URL('./handlers/add-gift-recipient.ts', import.meta.url)
        ),
        environment: {
          LOG_LEVEL: 'INFO',
          DATA_GRAPHQL_ENDPOINT: this.backend.data.graphqlUrl
        },
        timeout: cdk.Duration.seconds(30)
      }
    );

    // Grant permissions to the Lambda to interact with AppSync
    this.backend.data.resources.graphqlApi.grantMutation(
      addGiftRecipientHandler
    );

    return new stepfunctions_tasks.LambdaInvoke(
      this.stack,
      'AddGiftRecipientTask',
      {
        lambdaFunction: addGiftRecipientHandler,
        inputPath: '$.user',
        resultPath: '$.addGiftRecipientResult',
        resultSelector: { 'payload.$': '$.Payload' }
      }
    )
      .addRetry({
        maxAttempts: 3,
        interval: cdk.Duration.seconds(5),
        backoffRate: 2.0
      })
      .addCatch(
        new stepfunctions.Pass(this.stack, 'AddGiftRecipientError', {
          result: stepfunctions.Result.fromObject({
            success: false,
            error: 'Failed to add gift recipient'
          })
        }),
        {
          resultPath: '$.addGiftRecipientError'
        }
      );
  }

  public createWorkflow() {
    const purchaseGiftTask = this.createPaymentStep();
    const addGiftRecipientTask = this.createAddGiftRecipientStep();

    // Emails steps, and next steps provided
    const invitationSteps = this.getInvitationSteps({
      sendInfoEmail: this.createInformationEmailStep(),
      sendInviteEmail: this.createInviteEmailStep(),
      nextStep: addGiftRecipientTask
    });

    const mapInputForInvitation = new stepfunctions.Pass(
      this.stack,
      'MapInputForInvitation',
      {
        parameters: {
          user: {
            'email.$': '$.recipient.email',
            'firstName.$': '$.recipient.firstName',
            'lastName.$': '$.recipient.lastName',
            'uuid.$': '$.purchaseResult.payload.uuid',
            'subscriptionId.$': '$.purchaseResult.payload.subscriptionId',
            'stripePriceId.$': '$.recipient.stripePriceId',
            'owner.$': '$.buyerUsername'
          }
        }
      }
    );

    const processGiftSubscription = new stepfunctions.Pass(
      this.stack,
      'ProcessGiftSubscription',
      {
        parameters: {
          'recipient.$': '$.recipient',
          'paymentMethodId.$': '$.paymentMethodId',
          'stripeCustomerId.$': '$.stripeCustomerId',
          'buyerFirstName.$': '$.buyerFirstName',
          'buyerLastName.$': '$.buyerLastName',
          'buyerUsername.$': '$.buyerUsername'
        }
      }
    )
      .next(purchaseGiftTask)
      .next(mapInputForInvitation)
      .next(invitationSteps);

    const mapState = new stepfunctions.Map(this.stack, 'MapRecipients', {
      inputPath: '$',
      itemsPath: '$.recipients',
      parameters: {
        'recipient.$': '$$.Map.Item.Value',
        'paymentMethodId.$': '$.paymentMethodId',
        'stripeCustomerId.$': '$.stripeCustomerId',
        'buyerFirstName.$': '$.buyerFirstName',
        'buyerLastName.$': '$.buyerLastName',
        'buyerUsername.$': '$.buyerUsername'
      },
      resultPath: '$.mapResults'
    }).itemProcessor(processGiftSubscription);

    return new stepfunctions.StateMachine(
      this.stack,
      'GiftSubscriptionStateMachine',
      {
        definitionBody: DefinitionBody.fromChainable(mapState),
        timeout: cdk.Duration.minutes(5)
      }
    );
  }
}

export function createGiftSubscriptionWorkflow(backend: Backend) {
  const giftSubscriptionWorkflow = new GiftSubscriptionWorkflow(backend);
  const workflow = giftSubscriptionWorkflow.createWorkflow();

  const lambdaFunction =
    backend.createGiftSubscriptionsHandler.resources.lambda;

  /*
    To avoid circular dependency loop, a custom resource will update the lambda's permissions and 
    environment variables. It is set to deploy after the data and invitation stack
  */

  // Create a custom resource to update the Lambda function's environment
  const updateLambdaEnv = new cr.AwsCustomResource(
    giftSubscriptionWorkflow.stack,
    'UpdateLambdaEnvironment',
    {
      onCreate: {
        service: 'Lambda',
        action: 'updateFunctionConfiguration',
        parameters: {
          FunctionName: lambdaFunction.functionName,
          Environment: {
            Variables: {
              STATE_MACHINE_ARN: workflow.stateMachineArn
            }
          }
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          lambdaFunction.functionName
        )
      },
      onUpdate: {
        service: 'Lambda',
        action: 'updateFunctionConfiguration',
        parameters: {
          FunctionName: lambdaFunction.functionName,
          Environment: {
            Variables: {
              STATE_MACHINE_ARN: workflow.stateMachineArn
            }
          }
        },
        physicalResourceId: cr.PhysicalResourceId.of(
          lambdaFunction.functionName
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
    giftSubscriptionWorkflow.stack,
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
          `${lambdaFunction.role?.roleName}-StateMachinePolicy`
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
          `${lambdaFunction.role?.roleName}-StateMachinePolicy`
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
