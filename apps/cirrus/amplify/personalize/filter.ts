import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  AwsSdkCall,
  PhysicalResourceId
} from 'aws-cdk-lib/custom-resources';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Stack } from 'aws-cdk-lib';
import { Filter } from './types';
import { CfnDataset, CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { getResourceName } from '../utils/resource';

/**
 * Filter expression to exclude unpublished entities.
 *
 * Note: Currently this is the only filter we use. When more filter are added,
 * we can parametrize `createFilter` method.
 */
const FILTER_INCLUDE_PUBLISHED =
  'INCLUDE ItemID WHERE Items.PUBLISHED IN ("True") AND Items.GENRES IN ($entityType)';

/**
 * Creates a filter in Personalize by calling the AWS SDK.
 *
 * @param {Stack} stack - The CloudFormation stack.
 * @param {CfnDatasetGroup} datasetGroup - The dataset group.
 * @param {CfnDataset[]} dependencies - The dependencies of the dataset group.
 * @return {Filter} - The created filter.
 */
export function createFilter(
  stack: Stack,
  datasetGroup: CfnDatasetGroup,
  dependencies: CfnDataset[]
): Filter {
  const datasetGroupArn = datasetGroup.attrDatasetGroupArn;
  const filterName = getResourceName('PublishedFilter');

  const createSdkCall: AwsSdkCall = {
    action: 'CreateFilter',
    service: 'Personalize',
    parameters: {
      datasetGroupArn: datasetGroupArn,
      filterExpression: FILTER_INCLUDE_PUBLISHED,
      name: filterName
    },
    physicalResourceId: PhysicalResourceId.of(`${datasetGroupArn}-CreateFilter`)
  };

  const createCustomResource = new AwsCustomResource(
    stack,
    `${filterName}-CustomResourceUpdate`,
    {
      policy: AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['personalize:CreateFilter'],
          resources: [`arn:aws:personalize:${stack.region}:${stack.account}:*`]
        })
      ]),
      onUpdate: createSdkCall
    }
  );

  createCustomResource.node.addDependency(datasetGroup);
  dependencies.forEach((it) => {
    createCustomResource.node.addDependency(it);
  });

  const filter = {
    filterArn: createCustomResource.getResponseField('filterArn')
  };

  const deleteSdkCall: AwsSdkCall = {
    action: 'DeleteFilter',
    service: 'Personalize',
    parameters: {
      filterArn: filter.filterArn
    },
    physicalResourceId: PhysicalResourceId.of(`${datasetGroupArn}-DeleteFilter`)
  };

  const deleteCustomResource = new AwsCustomResource(
    stack,
    `${filterName}-CustomResourceDelete`,
    {
      policy: AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['personalize:DeleteFilter'],
          resources: [`arn:aws:personalize:${stack.region}:${stack.account}:*`]
        })
      ]),
      onDelete: deleteSdkCall
    }
  );

  deleteCustomResource.node.addDependency(createCustomResource);

  return filter;
}
