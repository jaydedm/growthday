import type { Backend } from './backend';

export function addDeletionProtection(backend: Backend) {
  const tables = backend.data.resources.cfnResources.amplifyDynamoDbTables;
  for (const table of Object.values(tables)) {
    table.deletionProtectionEnabled = true;
  }
}
