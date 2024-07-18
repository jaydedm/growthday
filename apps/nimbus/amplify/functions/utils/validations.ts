import { AppSyncResolverEvent } from 'aws-lambda';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';

export function assertAuthValidation(event: AppSyncResolverEvent<any>) {
  const identity = event.identity as AppSyncIdentityCognito;

  if (!identity?.sub || !identity?.username) {
    console.error('Unauthenticated request');
    throw new Error('UNAUTHENTICATED');
  }
}
