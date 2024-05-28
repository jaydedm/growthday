import { Stack } from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as opensearchserverless from "aws-cdk-lib/aws-opensearchserverless";
import * as iam from "aws-cdk-lib/aws-iam";
import {
  searchableTableMappings,
  searchableTables,
} from "./data/schema/searchableTableMappings";
import { getCdkContext } from "./utils/get-cdk-context";
import * as osis from "aws-cdk-lib/aws-osis";
import * as logs from "aws-cdk-lib/aws-logs";
import { RemovalPolicy } from "aws-cdk-lib";
import { getSearchResourceName } from "./utils/get-resource-name";

import type { Backend } from "./backend";

export function createOpenSearchResources(backend: Backend) {
  // Get the data stack
  const dataStack = Stack.of(backend.data);

  const envName = getCdkContext().name;

  searchableTables.forEach((tableName) => {
    const table =
      backend.data.resources.cfnResources.amplifyDynamoDbTables[tableName];

    // Check if the table resource is defined
    if (!table) {
      console.log(
        "amplifyDynamoDbTables:",
        backend.data.resources.cfnResources.amplifyDynamoDbTables,
      );
      console.log(`Table resource for ${tableName} is not defined`);
      return;
    }

    // Update table settings
    table.pointInTimeRecoveryEnabled = true;

    table.streamSpecification = {
      streamViewType: dynamodb.StreamViewType.NEW_IMAGE,
    };

    // Get the DynamoDB table ARN and name
    const tableArn = backend.data.resources.tables[tableName].tableArn;
    const tableDbName = backend.data.resources.tables[tableName].tableName;
    const collectionName = getSearchResourceName(tableName, "collection");
    const roleName = getSearchResourceName(tableName, "pipeline-role");

    const getDataAccessPolicyJson = (principals: string[] = []) => {
      return JSON.stringify([
        {
          Rules: [
            {
              ResourceType: "index",
              Resource: [`index/${collectionName}/*`],
              Permission: [
                "aoss:CreateIndex",
                "aoss:DeleteIndex",
                "aoss:UpdateIndex",
                "aoss:DescribeIndex",
                "aoss:ReadDocument",
                "aoss:WriteDocument",
              ],
            },
            {
              ResourceType: "collection",
              Resource: [`collection/${collectionName}`],
              Permission: [
                "aoss:CreateCollectionItems",
                "aoss:DeleteCollectionItems",
                "aoss:UpdateCollectionItems",
                "aoss:DescribeCollectionItems",
              ],
            },
          ],
          Principal: [
            ...principals,
            `arn:aws:iam::${dataStack.account}:role/aws-reserved/sso.amazonaws.com/AWSReservedSSO_gd-elrond_56f84d3f663b30e8`,
            `arn:aws:iam::${dataStack.account}:role/${roleName}`,
          ],
        },
      ]);
    };

    // Create a data access policy for the OpenSearch Serverless collection
    const dataAccessPolicy = new opensearchserverless.CfnAccessPolicy(
      dataStack,
      `${tableName}DataAccessPolicy`,
      {
        name: getSearchResourceName(tableName, "access-policy"),
        type: "data",
        policy: getDataAccessPolicyJson(),
      },
    );

    // Create an encryption policy for the OpenSearch Serverless collection
    const encryptionPolicy = new opensearchserverless.CfnSecurityPolicy(
      dataStack,
      `${tableName}EncryptionPolicy`,
      {
        name: getSearchResourceName(tableName, "encryption-policy"),
        type: "encryption",
        policy: JSON.stringify({
          Rules: [
            {
              ResourceType: "collection",
              Resource: [`collection/${collectionName}`],
            },
          ],
          AWSOwnedKey: true,
        }),
      },
    );

    // Create a network policy for the OpenSearch Serverless collection
    const networkPolicy = new opensearchserverless.CfnSecurityPolicy(
      dataStack,
      `${tableName}NetworkPolicy`,
      {
        name: getSearchResourceName(tableName, "network-policy"),
        type: "network",
        policy: JSON.stringify([
          {
            Rules: [
              {
                ResourceType: "collection",
                Resource: [`collection/${collectionName}`],
              },
              {
                ResourceType: "dashboard",
                Resource: [`collection/${collectionName}`],
              },
            ],
            AllowFromPublic: true,
          },
        ]),
      },
    );

    // Create an OpenSearch Serverless collection
    const openSearchCollection = new opensearchserverless.CfnCollection(
      dataStack,
      `${tableName}OpenSearchCollection`,
      {
        name: collectionName,
        type: "SEARCH",
        description: `Collection to hold data for ${tableName}`,
      },
    );
    // Make sure the collection depends on the encryption policy and network policy
    openSearchCollection.node.addDependency(encryptionPolicy);
    openSearchCollection.node.addDependency(networkPolicy);
    openSearchCollection.node.addDependency(dataAccessPolicy);

    // Get the S3Bucket ARN and Name
    const s3BucketArn = backend.storage.resources.bucket.bucketArn;
    const s3BucketName = backend.storage.resources.bucket.bucketName;

    // Get the region
    const region = dataStack.region;

    // Create an IAM role for OpenSearch Serverless integration
    const openSearchIntegrationPipelineRole = new iam.Role(
      dataStack,
      `${tableName}OpenSearchIntegrationPipelineRole`,
      {
        roleName: roleName,
        assumedBy: new iam.ServicePrincipal("osis-pipelines.amazonaws.com"),
        inlinePolicies: {
          openSearchPipelinePolicy: new iam.PolicyDocument({
            statements: [
              new iam.PolicyStatement({
                sid: "allowRunExportJob",
                effect: iam.Effect.ALLOW,
                actions: [
                  "dynamodb:DescribeTable",
                  "dynamodb:DescribeContinuousBackups",
                  "dynamodb:ExportTableToPointInTime",
                ],
                resources: [tableArn],
              }),
              new iam.PolicyStatement({
                sid: "allowCheckExportJob",
                effect: iam.Effect.ALLOW,
                actions: ["dynamodb:DescribeExport"],
                resources: [`${tableArn}/export/*`],
              }),
              new iam.PolicyStatement({
                sid: "allowReadFromStream",
                effect: iam.Effect.ALLOW,
                actions: [
                  "dynamodb:DescribeStream",
                  "dynamodb:GetRecords",
                  "dynamodb:GetShardIterator",
                ],
                resources: [`${tableArn}/stream/*`],
              }),
              new iam.PolicyStatement({
                sid: "allowReadAndWriteToS3ForExport",
                effect: iam.Effect.ALLOW,
                actions: [
                  "s3:GetObject",
                  "s3:AbortMultipartUpload",
                  "s3:PutObject",
                  "s3:PutObjectAcl",
                ],
                resources: [`${s3BucketArn}/${tableDbName}/*`],
              }),
              new iam.PolicyStatement({
                sid: "allowPipelineIngestion",
                effect: iam.Effect.ALLOW,
                actions: ["aoss:BatchGetCollection", "aoss:APIAccessAll"],
                resources: [`${openSearchCollection.attrArn}`],
              }),
              new iam.PolicyStatement({
                sid: "manageSecurityPolicy",
                effect: iam.Effect.ALLOW,
                actions: [
                  "aoss:CreateSecurityPolicy",
                  "aoss:GetSecurityPolicy",
                  "aoss:UpdateSecurityPolicy",
                ],
                resources: ["*"],
                conditions: {
                  StringEquals: {
                    "aoss:collection": openSearchCollection.name,
                  },
                },
              }),
            ],
          }),
        },
        managedPolicies: [
          iam.ManagedPolicy.fromAwsManagedPolicyName(
            "AmazonOpenSearchIngestionFullAccess",
          ),
        ],
      },
    );

    // OpenSearch Serverless template definition
    const openSearchTemplate = `
    version: "2"
    dynamodb-pipeline:
      source:
        dynamodb:
          acknowledgments: true
          tables:
            - table_arn: "${tableArn}"
              stream:
                start_position: "LATEST"
              export:
                s3_bucket: "${s3BucketName}"
                s3_region: "${region}"
                s3_prefix: "${tableDbName}/"
          aws:
            sts_role_arn: "${openSearchIntegrationPipelineRole.roleArn}"
            region: "${region}"
      sink:
        - opensearch:
            hosts:
              - "${openSearchCollection.attrCollectionEndpoint}"
            index: "${tableName.toLowerCase()}"
            index_type: "custom"
            template_content: |
              ${JSON.stringify(searchableTableMappings[tableName])}
            document_id: '\${getMetadata("primary_key")}'
            action: '\${getMetadata("opensearch_action")}'
            document_version: '\${getMetadata("document_version")}'
            document_version_type: "external"
            bulk_size: 4
            aws:
              serverless: true
              sts_role_arn: "${openSearchIntegrationPipelineRole.roleArn}"
              region: "${region}"
    `;

    const logGroup = new logs.LogGroup(dataStack, `${tableName}LogGroup`, {
      logGroupName: `/aws/vendedlogs/OpenSearchService/pipelines/${tableName}-${envName}/1`,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    // Create an OpenSearch Ingestion Service pipeline
    const cfnPipeline = new osis.CfnPipeline(
      dataStack,
      `${tableName}OSIPipeline`,
      {
        maxUnits: 4,
        minUnits: 1,
        pipelineConfigurationBody: openSearchTemplate,
        pipelineName: getSearchResourceName(
          tableName,
          "dynamodb-integration",
          28,
        ),
        logPublishingOptions: {
          isLoggingEnabled: true,
          cloudWatchLogDestination: {
            logGroup: logGroup.logGroupName,
          },
        },
      },
    );

    // const httpDataSource = backend.data.addHttpDataSource(
    //   `${tableName}HttpDataSource`,
    //   openSearchCollection.attrCollectionEndpoint,
    //   {
    //     authorizationConfig: {
    //       signingServiceName: "aoss",
    //       signingRegion: region,
    //     },
    //   },
    // );
    //
    // httpDataSource.grantPrincipal.addToPrincipalPolicy(
    //   new iam.PolicyStatement({
    //     actions: ["aoss:*"],
    //     resources: ["*"],
    //   }),
    // );
    //
    // if (httpDataSource.ds.serviceRoleArn) {
    //   dataAccessPolicy.addPropertyOverride(
    //     "Policy",
    //     getDataAccessPolicyJson([httpDataSource.ds.serviceRoleArn]),
    //   );
    // }
  });
}
