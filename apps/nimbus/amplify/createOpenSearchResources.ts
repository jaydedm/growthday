import { CustomResource, Duration, Stack } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as opensearchserverless from 'aws-cdk-lib/aws-opensearchserverless';
import * as iam from 'aws-cdk-lib/aws-iam';
import { searchableTables } from './data/schema/searchableTableMappings';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeJsLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import url from 'node:url';
import { PythonFunction } from '@aws-cdk/aws-lambda-python-alpha';
import { getSearchResourceName } from './utils/get-resource-name';
import type { Backend } from './backend';

import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  AwsSdkCall,
  PhysicalResourceId,
  Provider
} from 'aws-cdk-lib/custom-resources';

export function createOpenSearchResources(backend: Backend) {
  // Get the data stack
  const dataStack = Stack.of(backend.data);

  searchableTables.forEach((tableName) => {
    const tableWrapper =
      backend.data.resources.cfnResources.amplifyDynamoDbTables[tableName];

    // Check if the table resource is defined
    if (!tableWrapper) {
      console.log(
        'amplifyDynamoDbTables:',
        backend.data.resources.cfnResources.amplifyDynamoDbTables
      );
      console.log(`Table resource for ${tableName} is not defined`);
      return;
    }

    // Update table settings
    tableWrapper.pointInTimeRecoveryEnabled = true;
    tableWrapper.streamSpecification = {
      streamViewType: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES
    };

    // Get the DynamoDB table ARN and name
    const table = backend.data.resources.tables[tableName];

    // Create an OpenSearch Serverless collection
    const collectionName = getSearchResourceName(tableName, 'collection');
    const openSearchCollection = new opensearchserverless.CfnCollection(
      dataStack,
      `${tableName}OpenSearchCollection`,
      {
        name: collectionName,
        type: 'SEARCH',
        description: `Collection to hold data for ${tableName}`
      }
    );

    // Get the region
    const region = dataStack.region;

    const ddbStreamingFunction = new PythonFunction(
      dataStack,
      `${tableName}DDBStreamingFunction`,
      {
        entry: 'amplify/functions/ddb_python_streaming_function/',
        runtime: lambda.Runtime.PYTHON_3_12,
        handler: 'lambda_handler',
        index: 'python_streaming_function.py',
        environment: {
          OPENSEARCH_ENDPOINT: openSearchCollection.attrCollectionEndpoint,
          OPENSEARCH_REGION: region,
          DEBUG: '0', // Set as per your need
          OPENSEARCH_USE_EXTERNAL_VERSIONING: 'true'
        },
        memorySize: 512,
        timeout: Duration.seconds(60)
      }
    );

    ddbStreamingFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['aoss:APIAccessAll'],
        resources: [openSearchCollection.attrArn]
      })
    );

    ddbStreamingFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: [
          'dynamodb:GetRecords',
          'dynamodb:GetShardIterator',
          'dynamodb:DescribeStream',
          'dynamodb:ListStreams'
        ],
        resources: [table.tableArn, `${table.tableArn}/*`]
      })
    );

    // Add Opensearch as a source for AppSync
    const httpDataSource = backend.data.addHttpDataSource(
      `${tableName}HttpDataSource`,
      openSearchCollection.attrCollectionEndpoint,
      {
        authorizationConfig: {
          signingServiceName: 'aoss',
          signingRegion: region
        }
      }
    );

    httpDataSource.grantPrincipal.addToPrincipalPolicy(
      new iam.PolicyStatement({
        actions: ['aoss:*'],
        resources: [
          openSearchCollection.attrArn,
          `${openSearchCollection.attrArn}/*`
        ]
      })
    );

    const updateIndexFunction = new nodeJsLambda.NodejsFunction(
      dataStack,
      `${tableName}UpdateIndexFunction`,
      {
        entry: url.fileURLToPath(
          new URL(
            'functions/opensearch/update-index/handler.ts',
            import.meta.url
          )
        ),
        environment: {
          OPENSEARCH_ENDPOINT: openSearchCollection.attrCollectionEndpoint,
          DYNAMODB_TABLE_NAME: table.tableName,
          COLLECTION_NAME: tableName,
          STREAMING_LAMBDA_ARN: ddbStreamingFunction.functionArn
        },
        runtime: lambda.Runtime.NODEJS_20_X,
        // Keeping this high for tables having thousands of records
        timeout: Duration.minutes(5)
      }
    );

    updateIndexFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['aoss:*'],
        resources: [
          openSearchCollection.attrArn,
          `${openSearchCollection.attrArn}/*`
        ]
      })
    );

    updateIndexFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['dynamodb:DescribeTable', 'dynamodb:Scan'],
        resources: [table.tableArn, `${table.tableArn}/*`]
      })
    );

    updateIndexFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['lambda:InvokeFunction'],
        resources: [ddbStreamingFunction.functionArn]
      })
    );

    // Create a data access policy for the OpenSearch Serverless collection
    const dataAccessPolicy = new opensearchserverless.CfnAccessPolicy(
      dataStack,
      `${tableName}DataAccessPolicy`,
      {
        name: getSearchResourceName(tableName, 'access-policy'),
        type: 'data',
        policy: JSON.stringify([
          {
            Rules: [
              {
                ResourceType: 'index',
                Resource: [`index/${collectionName}/*`],
                Permission: [
                  'aoss:CreateIndex',
                  'aoss:DeleteIndex',
                  'aoss:UpdateIndex',
                  'aoss:DescribeIndex',
                  'aoss:ReadDocument',
                  'aoss:WriteDocument'
                ]
              },
              {
                ResourceType: 'collection',
                Resource: [`collection/${collectionName}`],
                Permission: [
                  'aoss:CreateCollectionItems',
                  'aoss:DeleteCollectionItems',
                  'aoss:UpdateCollectionItems',
                  'aoss:DescribeCollectionItems'
                ]
              }
            ],
            Principal: [
              httpDataSource.ds.serviceRoleArn,
              ddbStreamingFunction.role?.roleArn,
              updateIndexFunction.role?.roleArn,
              `arn:aws:iam::${dataStack.account}:role/aws-reserved/sso.amazonaws.com/AWSReservedSSO_gd-elrond_56f84d3f663b30e8`
            ]
          }
        ])
      }
    );

    // Create an encryption policy for the OpenSearch Serverless collection
    const encryptionPolicy = new opensearchserverless.CfnSecurityPolicy(
      dataStack,
      `${tableName}EncryptionPolicy`,
      {
        name: getSearchResourceName(tableName, 'encryption-policy'),
        type: 'encryption',
        policy: JSON.stringify({
          Rules: [
            {
              ResourceType: 'collection',
              Resource: [`collection/${collectionName}`]
            }
          ],
          AWSOwnedKey: true
        })
      }
    );

    // Create a network policy for the OpenSearch Serverless collection
    const networkPolicy = new opensearchserverless.CfnSecurityPolicy(
      dataStack,
      `${tableName}NetworkPolicy`,
      {
        name: getSearchResourceName(tableName, 'network-policy'),
        type: 'network',
        policy: JSON.stringify([
          {
            Rules: [
              {
                ResourceType: 'collection',
                Resource: [`collection/${collectionName}`]
              },
              {
                ResourceType: 'dashboard',
                Resource: [`collection/${collectionName}`]
              }
            ],
            AllowFromPublic: true
          }
        ])
      }
    );

    // Make sure the collection depends on the encryption policy and network policy
    openSearchCollection.node.addDependency(encryptionPolicy);
    openSearchCollection.node.addDependency(networkPolicy);
    openSearchCollection.node.addDependency(dataAccessPolicy);

    const awsSdkCall: AwsSdkCall = {
      action: 'listStreams',
      service: 'DynamoDBStreams',
      region,
      parameters: {
        TableName: table.tableName,
        TableStream: table.tableStreamArn
      },
      physicalResourceId: PhysicalResourceId.of(`${tableName}-ListStreams`)
    };

    const customResource = new AwsCustomResource(
      dataStack,
      `${tableName}AWSCustomResourceStream`,
      {
        policy: AwsCustomResourcePolicy.fromStatements([
          new iam.PolicyStatement({
            actions: ['dynamodb:*'],
            resources: [table.tableArn, `${table.tableArn}/*`]
          })
        ]),
        onCreate: awsSdkCall,
        onUpdate: awsSdkCall
      }
    );

    const tableStreamArn = customResource.getResponseField(
      'Streams.0.StreamArn'
    );

    ddbStreamingFunction.addEventSourceMapping(
      `${tableName}EventSourceMappingTableStream`,
      {
        eventSourceArn: tableStreamArn,
        startingPosition: lambda.StartingPosition.LATEST,
        batchSize: 5,
        bisectBatchOnError: true,
        retryAttempts: 10
      }
    );

    const version = updateIndexFunction.currentVersion.version;
    const provider = new Provider(dataStack, `${tableName}ProviderLambda`, {
      onEventHandler: updateIndexFunction
    });
    provider.node.addDependency(openSearchCollection);

    new CustomResource(dataStack, `${tableName}CustomResourceServiceToken`, {
      serviceToken: provider.serviceToken,
      properties: {
        Version: version
      }
    });
  });
}
