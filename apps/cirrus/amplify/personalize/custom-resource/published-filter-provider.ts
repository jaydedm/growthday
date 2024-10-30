import { Stack } from 'aws-cdk-lib';
import { ILogGroup } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { getResourceName } from '../../utils/resource';
import * as iam from 'aws-cdk-lib/aws-iam';
import { CustomResourceProviderConstruct } from './custom-resource-provider';
import { Filter } from '../types';
import { IDependable } from 'constructs/lib/dependency';

/**
 * The `PublishedFilter` custom resource.
 */
export class PublishedFilterProviderConstruct extends CustomResourceProviderConstruct<Filter> {
  readonly deps: IDependable[];

  constructor(
    scope: Construct,
    datasetGroup: CfnDatasetGroup,
    logGroup: ILogGroup,
    deps: IDependable[] = []
  ) {
    super(
      scope,
      datasetGroup,
      'published-filter-handler.ts',
      'published-filter-is-complete-handler.ts',
      logGroup,
      'PublishedFilter'
    );

    this.deps = deps;
  }

  create(): Filter {
    const customResource = super.createCustomResource();
    if (this.deps) {
      customResource.node.addDependency(...this.deps);
    }
    return {
      filterArn: customResource.getAttString('filterArn')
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

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'personalize:CreateFilter',
          'personalize:DescribeFilter',
          'personalize:DeleteFilter'
        ],
        resources: [`arn:aws:personalize:${stack.region}:${stack.account}:*`]
      })
    );

    return role;
  }

  configureHandlers() {}
}
