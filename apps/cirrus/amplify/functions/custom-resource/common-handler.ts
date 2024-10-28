import {
  CloudFormationCustomResourceCreateEvent,
  CloudFormationCustomResourceDeleteEvent,
  CloudFormationCustomResourceEvent,
  CloudFormationCustomResourceResponse,
  CloudFormationCustomResourceUpdateEvent
} from 'aws-lambda/trigger/cloudformation-custom-resource';
import { deleteSsmParam } from '../../utils/parameter-store';
import { Logger } from '@aws-lambda-powertools/logger';
import { setParameter } from '@aws-lambda-powertools/parameters/ssm';

const logger = new Logger({
  serviceName: 'EventHandler',
  logLevel: 'INFO'
});

export type CustomResourceEventHandlerResponse = {
  resourceArn: string;
  payload: any;
};

/**
 * Custom resource lambda serving as a `Provider` event handler.
 *
 * It encapsulates the logic for creating resources that do not have
 * a dedicated CloudFormation resource. For AWS Personalize,
 * examples include: filters, event trackers, and recommenders.
 */
export class CustomResourceEventHandler {
  readonly resourceName: string;
  readonly physicalResourceId: string;
  readonly ssmParamKeyPrefix: string;

  readonly callCreate: () => Promise<{
    resourceArn: string;
    payload: any;
  } | null>;

  readonly callDelete: (
    event: CloudFormationCustomResourceEvent
  ) => Promise<void>;

  constructor(
    resourceName: string,
    ssmParamKeyPrefix: string,
    physicalResourceId: string,
    callCreate: () => Promise<CustomResourceEventHandlerResponse | null>,
    callDelete: (event: CloudFormationCustomResourceEvent) => Promise<void>
  ) {
    this.resourceName = resourceName;
    this.ssmParamKeyPrefix = ssmParamKeyPrefix;
    this.physicalResourceId = physicalResourceId;

    this.callCreate = callCreate;
    this.callDelete = callDelete;
  }

  async handle(
    event: CloudFormationCustomResourceEvent
  ): Promise<CloudFormationCustomResourceResponse> {
    logger.info('Event:', JSON.stringify(event));

    switch (event.RequestType) {
      case 'Create':
        return await this.createCustomResource(event);
      case 'Update':
        return await this.updateCustomResource(event);
      case 'Delete':
        return await this.deleteCustomResource(event);
    }
  }

  async createCustomResource(event: CloudFormationCustomResourceCreateEvent) {
    logger.info(`Creating ${this.resourceName}`);

    try {
      const response = await this.callCreate();
      logger.info('Successfully created', response as any);

      if (!response) {
        logger.info(`Failed to create ${this.resourceName}, ARN is null`);
        return this.sendEventHandlerResponse(event, 'FAILED');
      }

      // This parameter is stored for internal use by the custom resource.
      // We need to retain the ARN for the custom resource so we can reference
      // it for "Update" and "Delete" events. The "Delete" event
      // does not include the `Data` part.
      await setParameter(
        `${this.ssmParamKeyPrefix}/${event.LogicalResourceId}`,
        {
          description: `${this.resourceName} ARN`,
          overwrite: true,
          value: response.resourceArn
        }
      );

      // This param is for external usage (lambdas / nimbus)
      await setParameter(`${this.ssmParamKeyPrefix}/${this.resourceName}`, {
        description: `${this.resourceName} ARN`,
        overwrite: true,
        value: response.resourceArn
      });

      return this.sendEventHandlerResponse(event, 'SUCCESS', response.payload);
    } catch (err: any) {
      logger.info(`Failed to create ${this.resourceName}`, err as any);
      return this.sendEventHandlerResponse(event, 'FAILED', err);
    }
  }

  async updateCustomResource(event: CloudFormationCustomResourceUpdateEvent) {
    logger.info(`Updating ${this.resourceName}`);
    return this.sendEventHandlerResponse(event, 'SUCCESS');
  }

  async deleteCustomResource(event: CloudFormationCustomResourceDeleteEvent) {
    logger.info(`Deleting ${this.resourceName}`);
    try {
      await this.callDelete(event);
      await deleteSsmParam(`${this.ssmParamKeyPrefix}/${this.resourceName}`);
      logger.info(`Called delete on ${this.resourceName}`);
      return this.sendEventHandlerResponse(event, 'SUCCESS');
    } catch (err) {
      logger.info(`Failed to delete ${this.resourceName}`, err as any);
      return this.sendEventHandlerResponse(event, 'FAILED', err);
    }
  }

  sendEventHandlerResponse(
    event: any,
    status: 'SUCCESS' | 'FAILED',
    data: any = {}
  ): CloudFormationCustomResourceResponse {
    return {
      Status: status,
      Reason: data?.message || 'Successful',
      PhysicalResourceId: event.PhysicalResourceId ?? this.physicalResourceId,
      StackId: event.StackId,
      RequestId: event.RequestId,
      LogicalResourceId: event.LogicalResourceId,
      Data: data
    };
  }
}
