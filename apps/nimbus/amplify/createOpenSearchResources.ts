import {
  CustomResource,
  Duration,
  Stack,
  NestedStack,
  NestedStackProps
} from 'aws-cdk-lib';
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

class OpenSearchTableStack extends NestedStack {
  constructor(
    scope: Stack,
    id: string,
    props: NestedStackProps,
    backend: Backend,
    tableName: string
  ) {
    super(scope, id, props);

    const dataStack = Stack.of(this);

    const tableWrapper =
      backend.data.resources.cfnResources.amplifyDynamoDbTables[tableName];

    if (!tableWrapper) {
      console.log(
        'amplifyDynamoDbTables:',
        backend.data.resources.cfnResources.amplifyDynamoDbTables
      );
      console.log(`Table resource for ${tableName} is not defined`);
      return;
    }

    const table = backend.data.resources.tables[tableName];

    const collectionName = getSearchResourceName(tableName, 'collection');
    const openSearchCollection = new opensearchserverless.CfnCollection(
      this,
      `${tableName}OpenSearchCollection`,
      {
        name: collectionName,
        type: 'SEARCH',
        description: `Collection to hold data for ${tableName}`
      }
    );

    const region = dataStack.region;

    const ddbStreamingFunction = new PythonFunction(
      this,
      `${tableName}DDBStreamingFunction`,
      {
        entry: 'amplify/functions/ddb_python_streaming_function/',
        runtime: lambda.Runtime.PYTHON_3_12,
        handler: 'lambda_handler',
        index: 'python_streaming_function.py',
        environment: {
          OPENSEARCH_ENDPOINT: openSearchCollection.attrCollectionEndpoint,
          OPENSEARCH_REGION: region,
          DEBUG: '0',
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
      this,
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

    const dataAccessPolicy = new opensearchserverless.CfnAccessPolicy(
      this,
      `${tableName}DataAccessPolicy`,
      {
        name: getSearchResourceName(tableName, 'access-policy-opensearch'),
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

    const encryptionPolicy = new opensearchserverless.CfnSecurityPolicy(
      this,
      `${tableName}EncryptionPolicy`,
      {
        name: getSearchResourceName(tableName, 'encryption-policy-opensearch'),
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

    const networkPolicy = new opensearchserverless.CfnSecurityPolicy(
      this,
      `${tableName}NetworkPolicy`,
      {
        name: getSearchResourceName(tableName, 'network-policy-opensearch'),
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
      this,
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
    const provider = new Provider(this, `${tableName}ProviderLambda`, {
      onEventHandler: updateIndexFunction
    });
    provider.node.addDependency(openSearchCollection);

    new CustomResource(this, `${tableName}CustomResourceServiceToken`, {
      serviceToken: provider.serviceToken,
      properties: {
        Version: version
      }
    });
  }
}

export function createOpenSearchResources(backend: Backend) {
  const dataStack = Stack.of(backend.data);

  searchableTables.forEach((tableName) => {
    new OpenSearchTableStack(
      dataStack,
      `${tableName}OpenSearchTableStack`,
      {},
      backend,
      tableName
    );
  });
}
