import { ScheduledEvent, Context } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import {
  getSchedulerNameFromParamStore,
  disableScheduler
} from './scheduler-utils';
import {
  fetchActiveViewSessions,
  deleteSessionById,
  fetchNextActiveSession
} from './view-session-graphql-utils';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'ViewSessionWatchdogHandler'
});

/**
 * ViewSessionWatchdogHandler
 *
 * This AWS Lambda function serves as a watchdog for monitoring and managing
 * `ActiveViewSessions`. It is triggered periodically by an EventBridge
 * scheduler to ensure that sessions which have not been updated within the last minute
 * are removed, thereby cleaning up stale or expired sessions.
 *
 * Workflow:
 * 1. **Pagination and Fetching**: The function queries the AppSync GraphQL API to retrieve
 *    a paginated list of active view sessions that were last updated more than 1 minute ago.
 *
 * 2. **Session Deletion**: For each session retrieved, the function checks the `updatedAt`
 *    timestamp. If the session is older than 1 minute, it is deleted by invoking the
 *    `deleteActiveSession` mutation via the AppSync client.
 *
 * 3. **Final Check**: After processing all the sessions, the function checks if any active
 *    sessions remain. If no sessions are found, the function disables the EventBridge
 *    scheduler to stop further invocations, effectively shutting down the watchdog.
 *
 * 4. **Error Handling**: The function includes comprehensive error handling and logging to
 *    provide detailed insights into its execution and potential issues.
 *
 * Parameters:
 * @param {ScheduledEvent} event - The event object containing details of the trigger, passed
 *                                  by AWS Lambda at invocation.
 * @param {Context} context - The context object provided by AWS Lambda containing information
 *                            about the invocation, function configuration, and execution environment.
 *
 * Returns:
 * The function does not return a value directly, but its side effects include the deletion of
 * outdated sessions and possibly disabling the scheduler based on the state of the session data.
 *
 * Important Environment Variables:
 * - `SCHEDULER_PARAM_NAME`: The name of the SSM Parameter Store key that holds the name of the
 *                            EventBridge scheduler rule.
 *
 * Example Invocation:
 * - This function is typically invoked by an EventBridge rule on a regular schedule (e.g., every minute).
 */
export const handler = async (event: ScheduledEvent, context: Context) => {
  logger.debug('Processing event:', { event });

  try {
    let nextToken: string | null = null;
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();

    // Loop through paginated results
    do {
      logger.debug(`fetching results from before ${oneMinuteAgo}`);
      const listResult = await fetchActiveViewSessions(oneMinuteAgo, nextToken);
      const sessions = listResult.data?.listActiveViewSessions?.items || [];
      nextToken = listResult.data?.listActiveViewSessions?.nextToken || null;

      logger.debug('listResult', JSON.stringify(listResult));
      logger.info(`Found ${sessions.length} results`);

      if (listResult?.errors?.length) {
        throw new Error(`GraphQL errors: ${JSON.stringify(listResult.errors)}`);
      }

      // Loop through the sessions and delete those that are older than 1 minute
      for (const session of sessions) {
        if (new Date(session.updatedAt) < new Date(oneMinuteAgo)) {
          logger.info(`Deleting session with id: ${session.id}`);
          const deleteResult = await deleteSessionById(session.id);

          if (deleteResult?.errors?.length) {
            throw new Error(
              `Failed to delete ActiveViewSession id: ${session.id} error: ${JSON.stringify(
                deleteResult.errors
              )}`
            );
          }
        }
      }
    } while (nextToken);

    // Check for remaining active sessions
    const nowListResult = await fetchNextActiveSession();
    logger.debug('listNextResult', JSON.stringify(nowListResult));

    if (
      !nowListResult.data ||
      !nowListResult.data.listActiveViewSessions?.items?.length
    ) {
      logger.info('No more active sessions, disabling the watchdog.');
      const schedulerName = await getSchedulerNameFromParamStore(
        process.env.SCHEDULER_PARAM_NAME!,
        logger
      );
      await disableScheduler(schedulerName, logger);
    }

    logger.info('Completed checking for expired View Sessions.');
  } catch (error) {
    logger.error(`Error in ViewSessionWatchdog: ${error}`);
    throw error;
  }
};
