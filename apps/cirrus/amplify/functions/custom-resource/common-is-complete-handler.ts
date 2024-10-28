import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { deleteSsmParam } from '../../utils/parameter-store';

const logger = new Logger({
  serviceName: 'IsCompleteHandler',
  logLevel: 'INFO'
});

/**
 * Custom resource lambda serving as a `Provider` is complete handler.
 *
 * It is part of waiter state machine and encapsulates the logic for
 * checking if the resource was successfully created - in 'ACTIVE' status
 * or successfully deleted - the status requests fails with not-found.
 */
export class CustomResourceIsCompleteHandler {
  readonly resourceName: string;
  readonly ssmParamKeyPrefix: string;
  readonly physicalResourceId: string;

  readonly callGetStatus: (
    event: CloudFormationCustomResourceEvent
  ) => Promise<string | null>;

  constructor(
    resourceName: string,
    ssmParamKeyPrefix: string,
    physicalResourceId: string,
    callGetStatus: (
      event: CloudFormationCustomResourceEvent
    ) => Promise<string | null>
  ) {
    this.resourceName = resourceName;
    this.ssmParamKeyPrefix = ssmParamKeyPrefix;
    this.physicalResourceId = physicalResourceId;

    this.callGetStatus = callGetStatus;
  }

  async handle(event: CloudFormationCustomResourceEvent) {
    logger.info('Event:', JSON.stringify(event));

    const status = await this.getStatus(event);

    switch (event.RequestType) {
      case 'Create':
        return {
          IsComplete: status === 'ACTIVE'
        };
      case 'Update':
        return {
          IsComplete: true
        };
      case 'Delete':
        const isComplete = !status;
        if (isComplete) {
          //Can be removed only after resource is successfully deleted
          await deleteSsmParam(
            `${this.ssmParamKeyPrefix}/${event.LogicalResourceId}`
          );
        }
        return {
          IsComplete: !status
        };
    }
  }

  async getStatus(
    event: CloudFormationCustomResourceEvent
  ): Promise<string | null | undefined> {
    logger.info(`Getting ${this.resourceName} status`);

    try {
      const status = await this.callGetStatus(event);

      if (status == null) {
        logger.info(`${this.resourceName} not found`);
        return null;
      }

      logger.info(`${this.resourceName} status: ${status}`);
      return status;
    } catch (err: any) {
      logger.info(`${this.resourceName} not found`);
      return null;
    }
  }
}
