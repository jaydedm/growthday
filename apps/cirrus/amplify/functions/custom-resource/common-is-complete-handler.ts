import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { Logger } from '@aws-lambda-powertools/logger';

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
  readonly physicalResourceId: string;
  readonly ssmParamKey: string;

  readonly callGetStatus: (
    event: CloudFormationCustomResourceEvent | null
  ) => Promise<string | null>;

  constructor(
    resourceName: string,
    physicalResourceId: string,
    ssmParamKey: string,
    callGetStatus: (
      event: CloudFormationCustomResourceEvent | null
    ) => Promise<string | null>
  ) {
    this.resourceName = resourceName;
    this.physicalResourceId = physicalResourceId;
    this.ssmParamKey = ssmParamKey;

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
        return {
          IsComplete: !status
        };
    }
  }

  async getStatus(
    event: CloudFormationCustomResourceEvent | null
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
