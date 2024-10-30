import { Stack } from 'aws-cdk-lib';
import { ILogGroup } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { getResourceName } from '../../utils/resource';
import * as iam from 'aws-cdk-lib/aws-iam';
import { CustomResourceProviderConstruct } from './custom-resource-provider';
import { InitialDatasets } from '../types';
import { IDependable } from 'constructs/lib/dependency';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { ENTITY_TABLE_SSM_KEY } from '../../constants';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { getCdkContext } from '../../utils/context';
import { SsmParameterResolver } from '../../utils/parameter-store';

/**
 * Custom resource that prepares initial datasets:
 * - entity interaction events from Snowflake unload bucket
 * - user life scores from Snowflake unload bucket
 * - items from nimbus `Entity` table
 *
 * The custom resource must be created before datasets, because interaction
 * events are a pre-requisite for data group. We're using storage bucket to
 * unload the initial datasets.
 *
 * Custom resource `UPDATE` and `DELETE` events do not change any underlying
 * resources.
 */
export class InitialDatasetsProviderConstruct extends CustomResourceProviderConstruct<InitialDatasets> {
  readonly deps: IDependable[];
  readonly personalizeBucket: IBucket;
  readonly snowflakeBucket: string;

  constructor(
    scope: Construct,
    personalizeBucket: IBucket,
    ssmParameterResolver: SsmParameterResolver,
    logGroup: ILogGroup,
    deps: IDependable[] = []
  ) {
    super(
      scope,
      null,
      'initial-datasets-handler.ts',
      'initial-datasets-is-complete-handler.ts',
      logGroup,
      'InitialDatasets'
    );

    this.deps = deps;
    this.personalizeBucket = personalizeBucket;
    this.snowflakeBucket = `snowflake-unload-${this.stack.account}-${this.stack.region}`;

    const entityTableArn =
      ssmParameterResolver.valueFromLookup(ENTITY_TABLE_SSM_KEY);

    this.role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:GetObject*', 's3:ListBucket*', 's3:PutObject*'],
        resources: [`${this.personalizeBucket.bucketArn}/*`]
      })
    );

    this.role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['dynamodb:Scan'],
        resources: [entityTableArn]
      })
    );
  }

  create(): InitialDatasets {
    const customResource = super.createCustomResource({
      AWS_ACCOUNT_ID: this.stack.account,
      CONTEXT_NAME: getCdkContext().name,
      DESTINATION_BUCKET: this.personalizeBucket.bucketName,
      PERSONALIZE_STACK_NAME: this.stack.stackName
    });
    if (this.deps) {
      customResource.node.addDependency(...this.deps);
    }
    return {
      bucketName: this.personalizeBucket.bucketName,
      customResource
    };
  }

  createRole(): Role {
    const role = new Role(this, `${this.node.id}Role`, {
      assumedBy: new ServicePrincipal('lambda.amazonaws.com'),
      roleName: getResourceName(`${this.node.id}Role`)
    });

    const stack = Stack.of(this);

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'ssm:DeleteParameter',
          'ssm:GetParameter',
          'ssm:PutParameter'
        ],
        resources: [
          `arn:aws:ssm:${stack.region}:${stack.account}:parameter/amplify/*`
        ]
      })
    );

    return role;
  }

  configureHandlers(onEventHandler: IFunction) {
    const snowflakeBucket = s3.Bucket.fromBucketName(
      this,
      'SnowflakeUnloadBucket',
      `snowflake-unload-${this.stack.account}-${this.stack.region}`
    );

    this.personalizeBucket.grantReadWrite(onEventHandler);
    snowflakeBucket.grantRead(onEventHandler);
  }
}
