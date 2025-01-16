import * as cdk from 'aws-cdk-lib';
import { NestedStack, NestedStackProps, Stack } from 'aws-cdk-lib';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import {
  DistributedMap,
  Map,
  ProcessorMode,
  ProcessorType,
  StateMachine,
  StateMachineType
} from 'aws-cdk-lib/aws-stepfunctions';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Construct } from 'constructs';
import * as url from 'node:url';
import type { Backend } from '../backend';
import { getResourceName } from '../utils/get-resource-name';
import { STEP_RETRY_CONFIG } from './types';

// import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
/**
 * Creates the Mongo Data Sync stack and Step Functions workflow.
 * @param backend - The backend configuration object.
 */
export function createMongoDataSync(backend: Backend) {
  const { graphqlApi } = backend.data.resources;
  const { graphqlUrl } = backend.data;

  const mongoDataSyncStack = new MongoDataSyncStack(
    Stack.of(backend.data),
    'MongoDataSync',
    {
      graphqlApi,
      graphqlUrl,
      createElrondUserHandler: backend.createElrondUserHandler.resources.lambda,
      dailyLifeScoreMigrationHandler:
        backend.dailyLifeScoreMigrationHandler.resources.lambda,
      monthlyLifeScoreMigrationHandler:
        backend.monthlyLifeScoreMigrationHandler.resources.lambda,
      growthCoinTransacionMigrationHandler:
        backend.growthCoinTransacionMigrationHandler.resources.lambda,
      noteMigrationHandler: backend.noteMigrationHandler.resources.lambda,
      eventNoteMigrationHandler:
        backend.eventNoteMigrationHandler.resources.lambda,
      lessonNotesMigrationHandler:
        backend.lessonNotesMigrationHandler.resources.lambda,
      journalMigrationHandler: backend.journalMigrationHandler.resources.lambda,
      challengeNotesMigrationHandler:
        backend.challengeNotesMigrationHandler.resources.lambda,
      certificateMigrationHandler:
        backend.certificateMigrationHandler.resources.lambda,
      thirdPartyMigrationHandler:
        backend.thirdPartyMigrationHandler.resources.lambda,
      createUsersCsvHandler: backend.createUsersCsvHandler.resources.lambda,
      lookupUserHandler: backend.lookupUserHandler.resources.lambda
    }
  );

  return mongoDataSyncStack;
}

/**
 * Stack properties for MongoDataSyncStack.
 */
export interface MongoDataSyncStackProps extends NestedStackProps {
  graphqlUrl: string;
  graphqlApi: IGraphqlApi;
  createElrondUserHandler: lambda.IFunction;
  dailyLifeScoreMigrationHandler: lambda.IFunction;
  monthlyLifeScoreMigrationHandler: lambda.IFunction;
  growthCoinTransacionMigrationHandler: lambda.IFunction;
  noteMigrationHandler: lambda.IFunction;
  eventNoteMigrationHandler: lambda.IFunction;
  lessonNotesMigrationHandler: lambda.IFunction;
  journalMigrationHandler: lambda.IFunction;
  challengeNotesMigrationHandler: lambda.IFunction;
  certificateMigrationHandler: lambda.IFunction;
  thirdPartyMigrationHandler: lambda.IFunction;
  createUsersCsvHandler: lambda.IFunction;
  lookupUserHandler: lambda.IFunction;
}

/**
 * The stack definition for MongoDataSync.
 */
export class MongoDataSyncStack extends NestedStack {
  private readonly graphqlApi: IGraphqlApi;
  private readonly graphqlUrl: string;
  private readonly s3Bucket: s3.Bucket;
  private readonly createElrondUserHandler: lambda.IFunction;
  private readonly dailyLifeScoreMigrationHandler: lambda.IFunction;
  private readonly monthlyLifeScoreMigrationHandler: lambda.IFunction;
  private readonly growthCoinTransacionMigrationHandler: lambda.IFunction;
  private readonly noteMigrationHandler: lambda.IFunction;
  private readonly eventNoteMigrationHandler: lambda.IFunction;
  private readonly lessonNotesMigrationHandler: lambda.IFunction;
  private readonly journalMigrationHandler: lambda.IFunction;
  private readonly challengeNotesMigrationHandler: lambda.IFunction;
  private readonly certificateMigrationHandler: lambda.IFunction;
  private readonly thirdPartyMigrationHandler: lambda.IFunction;
  private readonly createUsersCsvHandler: lambda.IFunction;
  private readonly lookupUserHandler: lambda.IFunction;

  constructor(scope: Construct, id: string, props: MongoDataSyncStackProps) {
    super(scope, id, props);

    this.graphqlApi = props.graphqlApi;
    this.graphqlUrl = props.graphqlUrl;
    this.createElrondUserHandler = props.createElrondUserHandler;
    this.dailyLifeScoreMigrationHandler = props.dailyLifeScoreMigrationHandler;
    this.monthlyLifeScoreMigrationHandler =
      props.monthlyLifeScoreMigrationHandler;
    this.growthCoinTransacionMigrationHandler =
      props.growthCoinTransacionMigrationHandler;
    this.noteMigrationHandler = props.noteMigrationHandler;
    this.eventNoteMigrationHandler = props.eventNoteMigrationHandler;
    this.lessonNotesMigrationHandler = props.lessonNotesMigrationHandler;
    this.journalMigrationHandler = props.journalMigrationHandler;
    this.challengeNotesMigrationHandler = props.challengeNotesMigrationHandler;
    this.certificateMigrationHandler = props.certificateMigrationHandler;
    this.thirdPartyMigrationHandler = props.thirdPartyMigrationHandler;
    this.createUsersCsvHandler = props.createUsersCsvHandler;
    this.lookupUserHandler = props.lookupUserHandler;

    // Create a new S3 bucket
    this.s3Bucket = new s3.Bucket(this, 'MongoDataSyncBucket', {
      versioned: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [
        {
          id: 'DeleteObjectsAfterOneWeek',
          enabled: true,
          expiration: cdk.Duration.days(3)
        }
      ]
    });

    // Create Glue Job for data extraction
    this.createWorkflow();
  }

  /**
   * Creates the Step Functions workflow.
   */
  public createWorkflow() {
    // IAM Role for Step Functions
    const stepFunctionRole = new iam.Role(this, 'StepFunctionRole', {
      assumedBy: new iam.ServicePrincipal('states.amazonaws.com')
    });

    stepFunctionRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['states:StartExecution'],
        resources: ['*']
      })
    );
    stepFunctionRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'lambda:InvokeFunction',
          's3:GetObject',
          's3:PutObject',
          's3:ListBucket'
        ],
        resources: [this.s3Bucket.bucketArn, `${this.s3Bucket.bucketArn}/*`]
      })
    );

    const ssmPolicyStatement = new iam.PolicyStatement({
      actions: [
        'ssm:GetParameterHistory',
        'ssm:GetParametersByPath',
        'ssm:GetParameters',
        'ssm:GetParameter',
        'ssm:DescribeParameters'
      ],
      resources: [
        `arn:aws:ssm:${cdk.Aws.REGION}:${cdk.Aws.ACCOUNT_ID}:parameter/amplify/*`
      ]
    });

    const s3PolicyStatement = new iam.PolicyStatement({
      actions: ['s3:PutObject'],
      resources: [`${this.s3Bucket.bucketArn}/*`] // Wildcard for all objects
    });

    // Lambda Invoke Task for the Generating of batches
    // This function may be un-necessary in the long term but keeping it just incase we need to parallelize
    // more when reading users from Mongo.
    const createBatchesFunction = this.createLambdaFunction(
      'CreateBatches',
      './functions/create-batches.ts',
      {
        BATCH_START: '0',
        BATCH_SIZE: '1000000',
        LIMIT: '1000000',
        DATABASE_NAME: 'GrowthDay'
      }
    );
    createBatchesFunction.addToRolePolicy(ssmPolicyStatement);
    const createBatchesTask = new LambdaInvoke(this, 'CreateBatchesTask', {
      lambdaFunction: createBatchesFunction,
      outputPath: '$.Payload',
      payload: stepfunctions.TaskInput.fromObject({})
    }).addRetry(STEP_RETRY_CONFIG);

    // Lambda Invoke Task: GenerateCSVFromMongo
    const generateCSVFromMongoFunction = this.createLambdaFunction(
      'GenerateCSVFromMongo',
      './functions/generate-csv-from-mongo-handler.ts',
      {
        INPUT_BUCKET_NAME: this.s3Bucket.bucketName,
        DATABASE_NAME: 'GrowthDay',
        UUID_FILTER: ''
      }
    );
    this.s3Bucket.grantPut(generateCSVFromMongoFunction);
    generateCSVFromMongoFunction.addToRolePolicy(ssmPolicyStatement);
    generateCSVFromMongoFunction.addToRolePolicy(s3PolicyStatement);

    // Add Lambda task to process each batch in the Map state
    const generateCSVFromMongoTask = new LambdaInvoke(
      this,
      'GenerateCSVFromMongoTask',
      {
        lambdaFunction: generateCSVFromMongoFunction,
        outputPath: '$.Payload',
        payload: stepfunctions.TaskInput.fromObject({
          batch_start: stepfunctions.JsonPath.stringAt('$.batch_start'),
          batch_end: stepfunctions.JsonPath.stringAt('$.batch_end'),
          file_name: stepfunctions.JsonPath.stringAt('$.file_name')
        })
      }
    ).addRetry(STEP_RETRY_CONFIG);

    const thirdPartyUserMigrationTask = new LambdaInvoke(
      this,
      'thirdParyUserMigrationTask',
      {
        lambdaFunction: this.thirdPartyMigrationHandler,
        outputPath: '$.Payload'
      }
    );

    const migrateDataTasks = new stepfunctions.Parallel(
      this,
      'MigrateDataParallel'
    )
      .branch(thirdPartyUserMigrationTask)
      .addRetry(STEP_RETRY_CONFIG);
    // Add Lambda task to process each batch in the Map state
    const createElrondUserTask = new LambdaInvoke(
      this,
      'CreateElrondUserTask',
      {
        lambdaFunction: this.createElrondUserHandler,
        outputPath: '$.Payload'
      }
    )
      .addRetry(STEP_RETRY_CONFIG)
      .next(migrateDataTasks);

    // Define Map for per user migration - s3 reading version..
    const migrateUserMap = new DistributedMap(this, 'MigrateUserMap', {
      maxConcurrency: 90,
      mapExecutionType: StateMachineType.STANDARD,
      resultWriter: new stepfunctions.ResultWriter({
        bucket: this.s3Bucket,
        prefix: 'results'
      }),
      itemReader: new stepfunctions.S3CsvItemReader({
        bucket: this.s3Bucket,
        //key: stepfunctions.JsonPath.stringAt('$.fileName'),
        key: 'user-data-batch.csv' // TODO: Might need to find a way to load multiple files in parallel in PROD?
        //maxItems: 5 // TODO: change this for better paralliziation later.
      })
    }).itemProcessor(createElrondUserTask, {
      mode: ProcessorMode.DISTRIBUTED,
      executionType: ProcessorType.EXPRESS
    });

    // Define Map State for parallel processing of batches Retrieves all of the user data from Mongo and writes batches into CSV format
    const processUsersMap = new Map(this, 'ProcessUsersMap', {
      maxConcurrency: 10, // Concurrency limit for parallel execution
      itemsPath: stepfunctions.JsonPath.stringAt('$.batches'),
      parameters: {
        'batch_start.$': '$$.Map.Item.Value.batch_start',
        'batch_end.$': '$$.Map.Item.Value.batch_end',
        'file_name.$': "States.Format('user-data-batch.csv')"
        //"States.Format('user-data-batch={}.csv', $$.Map.Item.Value.batch_start)"
      }
    }).itemProcessor(generateCSVFromMongoTask.next(migrateUserMap));

    // State Machine Definition
    new StateMachine(this, getResourceName('MongoDataSyncStateMachine'), {
      definition: createBatchesTask.next(processUsersMap),
      timeout: cdk.Duration.minutes(180),
      role: stepFunctionRole
    });

    // **************************************************************************************
    // WORKFLOW 2 migrate already migrated cognito users data!
    // **************************************************************************************
    // Create Users need access to the S3 output bucket for the workflow
    //this.s3Bucket.grantPut(this.createUsersCsvHandler);
    //this.createUsersCsvHandler.addToRolePolicy(s3PolicyStatement);
    // this.createUsersCsvHandler.addToRolePolicy(ssmPolicyStatement);
    const createUsersCsvTask = new LambdaInvoke(this, 'createUsersCsvHandler', {
      lambdaFunction: this.createUsersCsvHandler,
      outputPath: '$.Payload',
      payload: stepfunctions.TaskInput.fromObject({
        bucket: this.s3Bucket.bucketName,
        file_name: 'user_data_migration.csv'
      })
    });

    const dailyLifeScoreMigrationTask = new LambdaInvoke(
      this,
      'DailyLifeScoreMigrationTask',
      {
        lambdaFunction: this.dailyLifeScoreMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const monthlyLifeScoreMigrationTask = new LambdaInvoke(
      this,
      'MonthlyLifeScoreMigrationTask',
      {
        lambdaFunction: this.monthlyLifeScoreMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const growthCoinTransacionMigrationTask = new LambdaInvoke(
      this,
      'GrowthCoinTransacionMigrationTask',
      {
        lambdaFunction: this.growthCoinTransacionMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const noteMigrationTask = new LambdaInvoke(this, 'NoteMigrationTask', {
      lambdaFunction: this.noteMigrationHandler,
      outputPath: '$.Payload'
    });
    const eventNotesMigrationTask = new LambdaInvoke(
      this,
      'EventNotesMigrationTask',
      {
        lambdaFunction: this.eventNoteMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const lessonNotesMigrationTask = new LambdaInvoke(
      this,
      'LessonNotesMigrationTask',
      {
        lambdaFunction: this.lessonNotesMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const challengeNotesMigrationTask = new LambdaInvoke(
      this,
      'ChallengeNotesMigrationTask',
      {
        lambdaFunction: this.challengeNotesMigrationHandler,
        outputPath: '$.Payload'
      }
    );
    const journalMigrationTask = new LambdaInvoke(
      this,
      'JournalMigrationTask',
      {
        lambdaFunction: this.journalMigrationHandler,
        outputPath: '$.Payload'
      }
    );

    const legacyS3PolicyStatement = new iam.PolicyStatement({
      actions: ['s3:GetObject', 's3:PutObject', 's3:ListBucket'],
      resources: [
        '*',
        'arn:aws:s3:::growth-day-journal-uat/*',
        'arn:aws:s3:::growth-day-journal-prod/*'
      ]
    });
    this.journalMigrationHandler.addToRolePolicy(legacyS3PolicyStatement);

    const certificateMigrationTask = new LambdaInvoke(
      this,
      'certificateMigrationTask',
      {
        lambdaFunction: this.certificateMigrationHandler,
        outputPath: '$.Payload'
      }
    );

    const migrateUserDataTasks = new stepfunctions.Parallel(
      this,
      'MigrateUserDataParallel'
    )
      .branch(
        // dailyLifeScoreMigrationTask,
        // monthlyLifeScoreMigrationTask,
        // growthCoinTransacionMigrationTask,
        noteMigrationTask
        //eventNotesMigrationTask,
        //lessonNotesMigrationTask,
        //challengeNotesMigrationTask
        //  journalMigrationTask,
        //  certificateMigrationTask
      )
      .addRetry(STEP_RETRY_CONFIG);

    const lookupUserTask = new LambdaInvoke(this, 'lookupUserHandler', {
      lambdaFunction: this.lookupUserHandler,
      outputPath: '$.Payload'
    })
      .addRetry(STEP_RETRY_CONFIG)
      .next(migrateUserDataTasks);

    // Define Map for per user migration - s3 reading version..
    const migrateUserDataMap = new DistributedMap(this, 'MigrateUserDataMap', {
      maxConcurrency: 100,
      mapExecutionType: StateMachineType.STANDARD,
      resultWriter: new stepfunctions.ResultWriter({
        bucket: this.s3Bucket,
        prefix: 'results'
      }),
      itemReader: new stepfunctions.S3CsvItemReader({
        bucket: this.s3Bucket,
        key: 'user_data_migration.csv'
      })
    }).itemProcessor(lookupUserTask, {
      mode: ProcessorMode.DISTRIBUTED,
      executionType: ProcessorType.EXPRESS
    });

    // State Machine Definition
    new StateMachine(this, getResourceName('MongoDataMigrationStateMachine'), {
      definition: createUsersCsvTask.next(migrateUserDataMap),
      timeout: cdk.Duration.minutes(180),
      role: stepFunctionRole
    });
  }

  private createLambdaFunction(
    functionName: string,
    entry: string,
    additionalEnvironment?: { [key: string]: string }
  ): lambda.IFunction {
    return new nodeJsLambda.NodejsFunction(this, functionName, {
      entry: url.fileURLToPath(new URL(entry, import.meta.url)),
      runtime: lambda.Runtime.NODEJS_20_X,
      timeout: cdk.Duration.seconds(600),
      memorySize: 1024,
      environment: {
        DATA_GRAPHQL_ENDPOINT: this.graphqlUrl,
        POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
        POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
        LOG_LEVEL: 'INFO',
        ...additionalEnvironment
      }
    });
  }
}
