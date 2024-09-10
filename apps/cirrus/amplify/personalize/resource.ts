import * as personalize from 'aws-cdk-lib/aws-personalize';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cdk from 'aws-cdk-lib';
import * as constructs from 'constructs';
import { CfnDatasetGroup, CfnDataset } from 'aws-cdk-lib/aws-personalize';
import {
  getLowercaseResourceName,
  getResourceName,
  getResourceNameWithAccountSuffix
} from '../utils/resource';
import { EventTracker, Filter } from './types';
import { createEventTracker } from './event-tracker';
import { createFilter } from './filter';

/**
 * Represents a stack with AWS Personalize resources including:
 * data-group, datasets and a solution.
 */
export class PersonalizeStack extends constructs.Construct {
  readonly id: string;
  readonly bucket: string;
  readonly stack: cdk.Stack;
  readonly datasetGroup: CfnDatasetGroup;
  readonly datasetRole: iam.Role;
  readonly datasetItems: CfnDataset;
  readonly datasetItemInteractions: CfnDataset;
  readonly datasetUserLifescores: CfnDataset | null;

  readonly eventTracker: EventTracker;
  readonly filter: Filter;

  constructor(
    scope: constructs.Construct,
    id: string,
    bucketWithDatasets: string
  ) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);
    this.bucket = getResourceNameWithAccountSuffix(
      bucketWithDatasets,
      this.stack
    );

    // Initialize dataset group
    this.datasetGroup = this.createDatasetGroup();
    this.datasetRole = this.createDatasetRole();

    // Initialize datasets
    this.datasetItemInteractions = this.createEntityInteractionsDataSet();
    this.datasetItems = this.createEntityItemsDataSet();
    this.datasetUserLifescores = this.createUserLifescoresDataSet();

    // Initialize event tracker
    this.eventTracker = createEventTracker(
      this.stack,
      getResourceName('EntityEventTracker'),
      this.datasetGroup
    );

    // Create a recommender filter for unpublished entities
    this.filter = createFilter(this.stack, this.datasetGroup, [
      this.datasetItems,
      this.datasetItemInteractions
    ]);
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
    // Create the Interactions Schema
    const schema = new personalize.CfnSchema(
      this.stack,
      'EntityInteractionsSchema',
      {
        name: getResourceName('EntityInteractionsSchema'),
        domain: 'VIDEO_ON_DEMAND',
        schema: JSON.stringify({
          type: 'record',
          name: 'Interactions',
          namespace: 'com.amazonaws.personalize.schema',
          fields: [
            { name: 'USER_ID', type: 'string' },
            { name: 'ITEM_ID', type: 'string' },
            { name: 'CHANNEL', type: 'string', categorical: true },
            {
              name: 'ENTITY_TYPE',
              type: ['string', 'null'],
              categorical: true
            },
            { name: 'PLAN_LEVEL', type: ['string', 'null'], categorical: true },
            {
              name: 'EVENT_SOURCE',
              type: ['string', 'null'],
              categorical: true
            },
            { name: 'EVENT_TYPE', type: 'string' },
            { name: 'TIMESTAMP', type: 'long' }
          ],
          version: '1.0'
        })
      }
    );

    // Create the Interactions Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'EntityInteractionsDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket}/entity-interactions/`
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
    // Create the Items Schema
    const schema = new personalize.CfnSchema(this.stack, 'EntityItemsSchema', {
      name: getResourceName('EntityItemsSchema'),
      domain: 'VIDEO_ON_DEMAND',
      schema: JSON.stringify({
        type: 'record',
        name: 'Items',
        namespace: 'com.amazonaws.personalize.schema',
        fields: [
          { name: 'ITEM_ID', type: 'string' },
          // GENRES represent entity type, name GENRES is mandatory, cannot be changed
          { name: 'GENRES', type: ['string'], categorical: true },
          { name: 'TITLE', type: ['string', 'null'] },
          { name: 'PUBLISHED', type: 'string', categorical: true },
          { name: 'CREATION_TIMESTAMP', type: 'long' }
        ],
        version: '1.0'
      })
    });

    // Create the Interactions Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'EntityItemsDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket}/entity-items/`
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
    // Create the Users Schema
    const schema = new personalize.CfnSchema(
      this.stack,
      'UsersLifescoreSchema',
      {
        name: getResourceName('UsersLifescoreSchema'),
        domain: 'VIDEO_ON_DEMAND',
        schema: JSON.stringify({
          type: 'record',
          name: 'Users',
          namespace: 'com.amazonaws.personalize.schema',
          fields: [
            { name: 'USER_ID', type: 'string' },
            { name: 'AVERAGE_SCORE', type: ['int', 'null'], categorical: true },
            { name: 'CLARITY_SCORE', type: ['int', 'null'], categorical: true },
            { name: 'COURAGE_SCORE', type: ['int', 'null'], categorical: true },
            { name: 'ENERGY_SCORE', type: ['int', 'null'], categorical: true },
            {
              name: 'INFLUENCE_SCORE',
              type: ['int', 'null'],
              categorical: true
            },
            { name: 'MOOD_SCORE', type: ['int', 'null'], categorical: true },
            {
              name: 'MOVEMENT_SCORE',
              type: ['int', 'null'],
              categorical: true
            },
            {
              name: 'NECESSITY_SCORE',
              type: ['int', 'null'],
              categorical: true
            },
            {
              name: 'NUTRITION_SCORE',
              type: ['int', 'null'],
              categorical: true
            },
            {
              name: 'PRODUCTIVITY_SCORE',
              type: ['int', 'null'],
              categorical: true
            },
            { name: 'SLEEP_SCORE', type: ['int', 'null'], categorical: true }
          ],
          version: '1.0'
        })
      }
    );

    // Create the User Dataset
    const dataset = new personalize.CfnDataset(
      this.stack,
      'UsersLifescoreDataset',
      {
        datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
        datasetImportJob: {
          dataSource: {
            DataLocation: `s3://${this.bucket}/user-life-scores/`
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
}
