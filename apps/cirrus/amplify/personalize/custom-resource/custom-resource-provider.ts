import { CustomResource, Duration, Stack } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import { Provider } from 'aws-cdk-lib/custom-resources';
import * as url from 'node:url';
import { ILogGroup } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { Role } from 'aws-cdk-lib/aws-iam';
import { getCdkContext } from '../../utils/context';
import {
  ApplicationLogLevel,
  IFunction,
  LoggingFormat,
  SystemLogLevel
} from 'aws-cdk-lib/aws-lambda';
import { addBaselineTags } from '../../utils/tags';

/** Event handler lambda timeout. */
const LAMBDA_TIMEOUT = 10;

/** Total timeout for resource creation, 3 minutes */
const PROVIDER_TIMEOUT_SECONDS = 3 * 60;

/**
 * The `CustomResourceProvider` construct encapsulates all custom resources
 * that are needed to manage a resource on Personalize dataset group and
 * that doesn't have a dedicated CloudFormation construct.
 * The resource creation is an async operation.
 *
 * This includes:
 * - IAM role
 * - onEvent lambda
 * - isComplete lambda
 * - custom resource provider
 * - custom resource instance
 */
export abstract class CustomResourceProviderConstruct<T> extends Construct {
  readonly datasetGroup: CfnDatasetGroup | null;
  readonly lambdaOnEventHandler: string;
  readonly lambdaIsCompleteHandler: string;

  readonly logGroup: ILogGroup;
  readonly resourceName: string;
  readonly role: Role;
  readonly stack: Stack;

  protected constructor(
    scope: Construct,
    datasetGroup: CfnDatasetGroup | null,
    lambdaOnEventHandler: string,
    lambdaIsCompleteHandler: string,
    logGroup: ILogGroup,
    resourceName: string
  ) {
    super(scope, resourceName);

    this.datasetGroup = datasetGroup;
    this.lambdaOnEventHandler = lambdaOnEventHandler;
    this.lambdaIsCompleteHandler = lambdaIsCompleteHandler;
    this.logGroup = logGroup;
    this.resourceName = resourceName;

    this.role = this.createRole();
    this.stack = Stack.of(scope);
  }

  abstract create(): T;

  abstract createRole(): Role;

  abstract configureHandlers(
    onEventHandler: IFunction,
    isCompleteHandler: IFunction
  ): void;

  createCustomResource(
    env: Record<string, string> | null = null
  ): CustomResource {
    const environment = env ?? {
      CONTEXT_NAME: getCdkContext().name,
      DATASET_GROUP_ARN: this.datasetGroup?.attrDatasetGroupArn ?? ''
    };

    const onEventHandler = this.createHandler(
      'EventHandler',
      this.lambdaOnEventHandler,
      environment
    );

    const isCompleteHandler = this.createHandler(
      'IsCompleteHandler',
      this.lambdaIsCompleteHandler,
      environment
    );

    addBaselineTags(onEventHandler, isCompleteHandler);

    this.configureHandlers(onEventHandler, isCompleteHandler);

    const provider = new Provider(this, 'Provider', {
      disableWaiterStateMachineLogging: false,
      isCompleteHandler,
      logGroup: this.logGroup,
      onEventHandler,
      queryInterval: Duration.seconds(3),
      totalTimeout: Duration.seconds(PROVIDER_TIMEOUT_SECONDS)
    });

    return new CustomResource(this, 'CustomResource', {
      serviceToken: provider.serviceToken
    });
  }

  createHandler(
    name: string,
    handlerFile: string,
    environment: Record<string, string> = {}
  ) {
    return new nodeJsLambda.NodejsFunction(this, name, {
      applicationLogLevelV2: ApplicationLogLevel.DEBUG,
      environment,
      entry: url.fileURLToPath(
        new URL(
          `../../functions/custom-resource/${handlerFile}`,
          import.meta.url
        )
      ),
      loggingFormat: LoggingFormat.JSON,
      logGroup: this.logGroup,
      // Default 128 is too low and makes lambda fail with a timeout.
      // There is no meaningful error provided in this case, making it difficult to investigate.
      memorySize: 512,
      role: this.role,
      runtime: lambda.Runtime.NODEJS_20_X,
      // Helps to investigate initialization errors (better to test lambda in isolation)
      systemLogLevelV2: SystemLogLevel.DEBUG,
      timeout: Duration.seconds(LAMBDA_TIMEOUT)
    });
  }
}
