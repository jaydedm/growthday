import { Logger } from '@aws-lambda-powertools/logger';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import {
  DescribeRuleCommand,
  EventBridgeClient,
  PutRuleCommand
} from '@aws-sdk/client-eventbridge';

const eventBridgeClient = new EventBridgeClient({
  region: process.env.AWS_REGION
});

const SCHEDULE_EXPRESSION = 'rate(1 minute)';

/**
 * Fetches the scheduler name from SSM Parameter Store.
 * @param {string} paramName - The SSM parameter name.
 * @param {Logger} logger - The logger instance used for logging messages.
 * @returns {Promise<string>} - The scheduler rule name.
 * @throws Will throw an error if the parameter is not defined.
 */
export async function getSchedulerNameFromParamStore(
  paramName: string,
  logger: Logger
): Promise<string> {
  logger.info(`Fetching scheduler name from SSM parameter: ${paramName}`);
  if (!paramName) {
    throw new Error('Parameter name is not defined');
  }

  const schedulerName = await getParameter(paramName);
  if (!schedulerName) {
    throw new Error(
      `Failed to load scheduler name from SSM parameter: ${paramName}`
    );
  }

  return schedulerName;
}

/**
 * Ensures that the EventBridge scheduler rule is enabled.
 * @param {string} schedulerName - The name of the scheduler rule.
 * @param {Logger} logger - The logger instance used for logging messages.
 * @throws Will throw an error if the scheduler rule cannot be enabled.
 */
export async function ensureSchedulerIsEnabled(
  schedulerName: string,
  logger: Logger
): Promise<void> {
  logger.info(`Ensuring scheduler ${schedulerName} is enabled.`);

  try {
    const describeRuleCommand = new DescribeRuleCommand({
      Name: schedulerName
    });
    const ruleDetails = await eventBridgeClient.send(describeRuleCommand);

    if (ruleDetails.State === 'DISABLED') {
      logger.info(`Scheduler ${schedulerName} is disabled. Enabling it now...`);
      const putRuleCommand = new PutRuleCommand({
        Name: schedulerName,
        State: 'ENABLED',
        ScheduleExpression: SCHEDULE_EXPRESSION
      });
      await eventBridgeClient.send(putRuleCommand);
      logger.info(`Scheduler ${schedulerName} has been enabled.`);
    } else if (ruleDetails.State === 'ENABLED') {
      logger.info(`Scheduler ${schedulerName} is already enabled.`);
    } else {
      logger.warn(
        `Scheduler ${schedulerName} is in an unexpected state: ${ruleDetails.State}`
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'ResourceNotFoundException') {
        logger.error(`Scheduler ${schedulerName} not found.`);
      } else {
        logger.error(`Failed to enable scheduler: ${error.message}`);
        throw error;
      }
    }
  }
}

/**
 * Disables the EventBridge scheduler rule.
 * @param {string} schedulerName - The name of the scheduler rule.
 * @param {Logger} logger - The logger instance used for logging messages.
 * @throws Will throw an error if the scheduler rule cannot be disabled.
 */
export async function disableScheduler(
  schedulerName: string,
  logger: Logger
): Promise<void> {
  logger.info(`Disabling scheduler ${schedulerName}`);

  try {
    const describeRuleCommand = new DescribeRuleCommand({
      Name: schedulerName
    });
    const ruleDetails = await eventBridgeClient.send(describeRuleCommand);

    if (ruleDetails.State === 'ENABLED') {
      logger.info(`Scheduler ${schedulerName} is enabled. Disabling it now...`);

      const disableRuleCommand = new PutRuleCommand({
        Name: schedulerName,
        State: 'DISABLED',
        ScheduleExpression: SCHEDULE_EXPRESSION
      });
      await eventBridgeClient.send(disableRuleCommand);
      logger.info(`Scheduler ${schedulerName} has been disabled.`);
    } else if (ruleDetails.State === 'DISABLED') {
      logger.info(`Scheduler ${schedulerName} is already disabled.`);
    } else {
      logger.warn(
        `Scheduler ${schedulerName} is in an unexpected state: ${ruleDetails.State}`
      );
    }
  } catch (error) {
    logger.error(`Failed to disable scheduler: ${error}`);
    throw error;
  }
}
