import * as personalize from 'aws-cdk-lib/aws-personalize';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cdk from 'aws-cdk-lib';
import * as constructs from 'constructs';
import { CfnDatasetGroup, CfnDataset } from 'aws-cdk-lib/aws-personalize';
import { getLowercaseResourceName, getResourceName } from '../utils/resource';

/**
 * Represents a stack with AWS Personalize resources including:
 * data-group, datasets and a solution.
 */
export class PersonalizeApi extends constructs.Construct {
  readonly id: string;
  readonly bucket: string;
  readonly stack: cdk.Stack;
  readonly datasetGroup: CfnDatasetGroup;
  readonly datasetRole: iam.Role;
  readonly datasetItems: CfnDataset;
  readonly datasetItemInteractions: CfnDataset;

  constructor(
    scope: constructs.Construct,
    id: string,
    bucketWithDatasets: string
  ) {
    super(scope, id);
    this.id = id;
    this.bucket = bucketWithDatasets;
    this.stack = cdk.Stack.of(this);

    // Initialize dataset group
    this.datasetGroup = this.createDatasetGroup();
    this.datasetRole = this.createDatasetRole();

    // Initialize datasets
    this.datasetItemInteractions = this.createEntityInteractionsDataSet();
    this.datasetItems = this.createEntityItemsDataSet();
  }

  // Initialize dataset group
  createDatasetGroup() {
    return new personalize.CfnDatasetGroup(
      this.stack,
      'PersonalizeDatasetGroup',
      {
        name: getResourceName('EntityDatasetGroup'),
        domain: 'VIDEO_ON_DEMAND'
      }
    );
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
    const schema = new personalize.CfnSchema(this.stack, 'PersonalizeSchema', {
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
          { name: 'ENTITY_TYPE', type: 'string', categorical: true },
          { name: 'PLAN_LEVEL', type: 'string', categorical: true },
          { name: 'EVENT_SOURCE', type: 'string', categorical: true },
          { name: 'EVENT_TYPE', type: 'string' },
          { name: 'TIMESTAMP', type: 'long' }
        ],
        version: '1.0'
      })
    });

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
    const schema = new personalize.CfnSchema(this.stack, 'ItemsSchema', {
      name: getResourceName('EntitySchema'),
      domain: 'VIDEO_ON_DEMAND',
      schema: JSON.stringify({
        type: 'record',
        name: 'Items',
        namespace: 'com.amazonaws.personalize.schema',
        fields: [
          { name: 'ITEM_ID', type: 'string' },
          { name: 'GENRES', type: ['string'], categorical: true },
          { name: 'TITLE', type: 'string' },
          { name: 'CREATION_TIMESTAMP', type: 'long' }
        ],
        version: '1.0'
      })
    });

    // Create the Interactions Dataset
    const dataset = new personalize.CfnDataset(this.stack, 'EntityDataset', {
      datasetGroupArn: this.datasetGroup.attrDatasetGroupArn,
      datasetImportJob: {
        dataSource: {
          DataLocation: `s3://${this.bucket}/entity-items/`
        },
        jobName: getLowercaseResourceName('entity-import-job'),
        roleArn: this.datasetRole.roleArn
      },
      datasetType: 'Items',
      name: getResourceName('EntityDataset'),
      schemaArn: schema.attrSchemaArn
    });

    // Ensure the dataset is created only after the dataset group and schema
    dataset.node.addDependency(this.datasetGroup);
    dataset.node.addDependency(schema);

    return dataset;
  }
}
