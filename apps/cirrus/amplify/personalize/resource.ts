import * as personalize from 'aws-cdk-lib/aws-personalize';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cdk from 'aws-cdk-lib';
import * as constructs from 'constructs';
import { getLowercaseResourceName, getResourceName } from '../utils/resource';
import { ILogGroup, LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { getCdkContext } from '../utils/context';
import { nameUniquePerStack } from '../utils/naming';
import { InitialDatasetsProviderConstruct } from './custom-resource/initial-datasets-provider';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { SsmParameterResolver } from '../utils/parameter-store';
import { CfnDataset, CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { EventTracker, Filter } from './types';
import { createEntityInterationSchema } from './schema/entity-interactions';
import { createEntityItemsSchema } from './schema/entity-items';
import { createUserLifeScoresSchema } from './schema/user-life-scores';
import { EventTrackerProviderConstruct } from './custom-resource/event-tracker-provider';
import { PublishedFilterProviderConstruct } from './custom-resource/published-filter-provider';

/**
 * Represents a stack with AWS Personalize resources including:
 * data-group, datasets and a solution.
 */
export class PersonalizeStack extends constructs.Construct {
  readonly id: string;
  readonly bucket: IBucket;
  readonly stack: cdk.Stack;
  readonly customResourceLogGroup: ILogGroup;
  readonly datasetGroup: CfnDatasetGroup;
  readonly datasetRole: iam.Role;

  readonly datasetItems: CfnDataset;
  readonly datasetItemInteractions: CfnDataset;
  readonly datasetUserLifescores: CfnDataset | null;

  readonly eventTracker: EventTracker;
  readonly publishedFilter: Filter;

  constructor(
    scope: constructs.Construct,
    id: string,
    bucket: IBucket,
    ssmParameterResolver: SsmParameterResolver
  ) {
    super(scope, id);
    this.id = id;
    this.bucket = bucket;
    this.stack = cdk.Stack.of(this);

    this.customResourceLogGroup = this.createCustomResourceLogGroup();

    // Initialize datasets
    const initialDatasets = new InitialDatasetsProviderConstruct(
      this,
      this.bucket,
      ssmParameterResolver,
      this.customResourceLogGroup
    ).create();

    // Initialize dataset group
    this.datasetGroup = this.createDatasetGroup();
    this.datasetRole = this.createDatasetRole();

    this.datasetGroup.node.addDependency(initialDatasets.customResource);

    // Initialize datasets
    this.datasetItemInteractions = this.createEntityInteractionsDataSet();
    this.datasetItems = this.createEntityItemsDataSet();
    this.datasetUserLifescores = this.createUserLifescoresDataSet();

    const datasets = [
      this.datasetItems,
      this.datasetItemInteractions,
      this.datasetUserLifescores
    ];

    // Initialize event tracker
    this.eventTracker = new EventTrackerProviderConstruct(
      this.stack,
      this.datasetGroup,
      this.customResourceLogGroup,
      datasets
    ).create();

    // Create a recommender filter for unpublished entities
    this.publishedFilter = new PublishedFilterProviderConstruct(
      this.stack,
      this.datasetGroup,
      this.customResourceLogGroup,
      datasets
    ).create();
  }

  // Initialize dataset group
  createDatasetGroup() {
    return new personalize.CfnDatasetGroup(this.stack, 'EntityDatasetGroup', {
      name: getResourceName('EntityDatasetGroup'),
      domain: 'VIDEO_ON_DEMAND'
    });
  }

  // Define an IAM role for Personalize to access the dataset
  createDatasetRole() {
    return new iam.Role(this.stack, 'PersonalizeRole', {
      assumedBy: new iam.ServicePrincipal('personalize.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName(
          'service-role/AmazonPersonalizeFullAccess'
        )
      ]
    });
  }

  createEntityInteractionsDataSet(): CfnDataset {
    const schema = createEntityInterationSchema(this.stack);

    // Create the Interactions Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'EntityInteractionsDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket.bucketName}/entity-interactions/`
          },
          jobName: getLowercaseResourceName('entity-interactions-import-job'),
          roleArn: this.datasetRole.roleArn
        },
        datasetType: 'Interactions',
        name: getResourceName('EntityInteractionsDataset'),
        schemaArn: schema.attrSchemaArn
      }
    );

    // Ensure the dataset is created only after the dataset group and schema
    dataset.node.addDependency(this.datasetGroup);
    dataset.node.addDependency(schema);

    return dataset;
  }

  createEntityItemsDataSet(): CfnDataset {
    const schema = createEntityItemsSchema(this.stack);

    // Create the Interactions Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'EntityItemsDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket.bucketName}/entity-items/`
          },
          jobName: getLowercaseResourceName('entity-import-job'),
          roleArn: this.datasetRole.roleArn
        },
        datasetType: 'Items',
        name: getResourceName('EntityItemsDataset'),
        schemaArn: schema.attrSchemaArn
      }
    );

    // Ensure the dataset is created only after the dataset group and schema
    dataset.node.addDependency(this.datasetGroup);
    dataset.node.addDependency(schema);

    return dataset;
  }

  /**
   * Creates a user life scores dataset.
   * User metadata follow the assessment categories for daily life scores.
   *
   * Note: An initial dataset must include a header row that complies with
   * the schema and at least one non-empty row. Only the user ID is mandatory,
   * the scores can be null or empty.
   *
   * @returns {CfnDataset} The created user lifescores dataset.
   */
  createUserLifescoresDataSet(): CfnDataset {
    const schema = createUserLifeScoresSchema(this.stack);

    // Create the User Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'UsersLifescoreDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket.bucketName}/user-life-scores/`
          },
          jobName: getLowercaseResourceName('user-life-scores-import-job'),
          roleArn: this.datasetRole.roleArn
        },
        datasetType: 'Users',
        name: getResourceName('UsersLifescoreDataset'),
        schemaArn: schema.attrSchemaArn
      }
    );

    // Ensure the dataset is created only after the dataset group and schema
    dataset.node.addDependency(this.datasetGroup);
    dataset.node.addDependency(schema);

    return dataset;
  }

  createCustomResourceLogGroup(): ILogGroup {
    const context = getCdkContext();
    return new LogGroup(this, 'CustomResourceLogGroup', {
      retention: RetentionDays.ONE_DAY,
      logGroupName: nameUniquePerStack(
        this.stack,
        `/amplify/cirrus/${context.name}/personalize/custom-resource`
      )
    });
  }
}
