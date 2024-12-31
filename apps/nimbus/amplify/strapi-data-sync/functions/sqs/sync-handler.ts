import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import pluralize from 'pluralize';
import { coerceArray } from '../../../utils/coerce-array';
import { keyBy } from '../../../utils/key-by';
import { AppSyncModel, Relationships } from './types';
import { generateGraphQLQuery } from './utils/generate-graphql-query';
import { runGraphqlQuery } from './utils/run-graphql-query';

export class SyncHandler {
  logger: Logger = new Logger({
    serviceName: 'SyncHandler',
    logLevel: (process.env.LOG_LEVEL as LogLevel) || 'INFO'
  });
  modelName: string;
  appSyncModel: AppSyncModel;
  relationships: Relationships;
  primaryKey: string;
  primaryKeyType: string = 'ID';

  constructor(appSyncModel: AppSyncModel, relationships: Relationships = {}) {
    this.appSyncModel = appSyncModel;
    this.primaryKey = appSyncModel.primaryKey;
    if (appSyncModel.primaryKeyType) {
      this.primaryKeyType = appSyncModel.primaryKeyType;
    }
    this.modelName = appSyncModel.name;
    this.relationships = relationships;
  }

  async transformRawEntry(entry: any): Promise<any> {
    return entry;
  }

  transform(entry: any): any {
    return entry;
  }

  async fetch(primaryKey: string) {
    this.logger.info(`[${this.modelName} fetch] Fetching ID:`, primaryKey);
    const response = (
      await runGraphqlQuery(this.queryForGet, this.logger, {
        [this.primaryKey]: primaryKey
      })
    )[`get${this.modelName}`];
    this.logger.info(`[${this.modelName} fetch] Fetched:`, response);
    return response;
  }

  async list(filter: any, nextToken?: string | null): Promise<any[]> {
    this.logger.info(`[${this.modelName} list] Listing filters:`, filter);

    const response = (
      await runGraphqlQuery(this.queryForList, this.logger, {
        filter,
        ...(nextToken ? { nextToken } : {})
      })
    )[`list${pluralize(this.modelName)}`];

    const newNextToken = response.nextToken;

    const items = response.items;

    this.logger.info(`[${this.modelName} list] Listed:`, response.items);

    if (newNextToken) {
      this.logger.info(
        `[${this.modelName} list] Next Token, Fetching next page:`,
        newNextToken
      );
      const newItems = await this.list(filter, newNextToken);

      return [...items, ...newItems];
    }

    return items;
  }

  async delete(rawEntryInput: any, ignoreTransform?: boolean) {
    const rawEntry = ignoreTransform
      ? rawEntryInput
      : await this.transformRawEntry(rawEntryInput);
    const transformedEntry = ignoreTransform
      ? { ...rawEntryInput }
      : { ...this.transform(rawEntry) };
    const existingEntry = await this.fetch(transformedEntry[this.primaryKey]);
    this.logger.info(`[${this.modelName} Starting delete]`, {
      transformedEntry,
      existingEntry,
      rawEntry,
      rawEntryInput,
      ignoreTransform
    });
    this.logger.info(
      `[${this.modelName} delete] Deleting entry:`,
      transformedEntry
    );
    const response = (
      await runGraphqlQuery(this.queryForDelete, this.logger, {
        input: {
          [this.primaryKey]: transformedEntry[this.primaryKey]
        }
      })
    )[`delete${this.modelName}`];
    this.logger.info(`[${this.modelName} delete] Deleted:`, response);
    await this.processHasOneRelations('delete', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    await this.processHasManyRelations('delete', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    await this.processManyToManyRelations('delete', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    return response;
  }

  async update(
    rawEntry: any,
    {
      existingEntry,
      transformedEntry
    }: { existingEntry: any; transformedEntry: any }
  ) {
    this.logger.info(
      `[${this.modelName} update] Updating entry:`,
      transformedEntry
    );
    const response = (
      await runGraphqlQuery(this.queryForUpdate, this.logger, {
        input: transformedEntry
      })
    )[`update${this.modelName}`];
    this.logger.info(`[${this.modelName} update] Updated:`, response);
    await this.processHasOneRelations('update', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    await this.processHasManyRelations('update', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    await this.processManyToManyRelations('update', {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    });
    return response;
  }

  async create(rawEntry: any, { transformedEntry }: { transformedEntry: any }) {
    this.logger.info(
      `[${this.modelName} create] Creating entry:`,
      transformedEntry
    );
    const response = (
      await runGraphqlQuery(this.queryForCreate, this.logger, {
        input: transformedEntry
      })
    )[`create${this.modelName}`];
    this.logger.info(`[${this.modelName} create] Created:`, response);
    await this.processHasOneRelations('create', {
      rawEntry,
      transformedEntry,
      response
    });
    await this.processHasManyRelations('create', {
      rawEntry,
      transformedEntry,
      response
    });
    await this.processManyToManyRelations('create', {
      rawEntry,
      transformedEntry,
      response
    });
    return response;
  }

  async upsert(rawEntryInput: any, extraProps: any = {}) {
    const rawEntry = await this.transformRawEntry(rawEntryInput);
    const transformedEntry = {
      ...this.transform(rawEntry),
      ...extraProps
    };
    const existingEntry = await this.fetch(transformedEntry[this.primaryKey]);
    this.logger.info(`[${this.modelName} Starting upsert]`, {
      transformedEntry,
      existingEntry,
      rawEntry,
      rawEntryInput,
      extraProps
    });

    return existingEntry
      ? this.update(rawEntry, { existingEntry, transformedEntry })
      : this.create(rawEntry, { transformedEntry });
  }

  async processHasOneRelations(
    method: 'create' | 'update' | 'delete',
    {
      existingEntry,
      rawEntry,
      transformedEntry,
      response
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
      response?: any;
    } = {}
  ) {
    if (!Object.keys(this.relationships.hasOne ?? {}).length) {
      return;
    }
    this.logger.info(
      `[${this.modelName} Starting processHasOneRelations ${method}]`,
      {
        existingEntry,
        rawEntry,
        transformedEntry,
        response
      }
    );
    const entryId = response[this.primaryKey];
    for (let sourceKey in this.relationships.hasOne) {
      const { modelKey, handler } = this.relationships.hasOne[sourceKey];

      const relatedRawEntry = rawEntry[sourceKey];
      const relatedExistingEntry = (
        await handler.list({
          [modelKey]: { eq: entryId }
        })
      )[0];
      const relatedExistingEntryId = relatedExistingEntry?.[handler.primaryKey];

      if (method === 'delete') {
        if (relatedExistingEntryId) {
          this.logger.info(
            `[${this.modelName} processHasOneRelations ${method}] Deleting related entry, Relationship Key: ${sourceKey}`,
            {
              modelKey,
              relatedRawEntry,
              relatedExistingEntryId
            }
          );
          await handler.delete(
            {
              [handler.primaryKey]: relatedExistingEntryId
            },
            true
          );
        }
        return;
      }

      const relatedEntryId = relatedRawEntry
        ? handler.transform(relatedRawEntry)[handler.primaryKey]
        : undefined;

      if (
        method === 'update' &&
        relatedExistingEntryId &&
        (!relatedEntryId || relatedEntryId !== relatedExistingEntryId)
      ) {
        this.logger.info(
          `[${this.modelName} processHasOneRelations ${method}] Deleting related entry, Relationship Key: ${sourceKey}`,
          relatedExistingEntryId
        );
        await handler.delete(
          {
            [handler.primaryKey]: relatedExistingEntryId
          },
          true
        );
      }

      if (relatedRawEntry) {
        const extraProps = { [modelKey]: entryId };
        this.logger.info(
          `[${this.modelName} processHasOneRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
          { relatedRawEntry, extraProps }
        );
        await handler.upsert(relatedRawEntry, extraProps);
      }
    }
  }

  async processHasManyRelations(
    method: 'create' | 'update' | 'delete',
    {
      rawEntry,
      response
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
      response?: any;
    } = {}
  ) {
    if (!Object.keys(this.relationships.hasMany ?? {}).length) {
      return;
    }
    this.logger.info(
      `[${this.modelName} Starting processHasManyRelations ${method}]`,
      {
        rawEntry,
        response
      }
    );
    const entryId = response[this.primaryKey];

    const process = async (
      modelKey: string,
      entries: {
        relatedRawEntries: any[];
        sourceKey: string;
        handler: SyncHandler;
      }[]
    ) => {
      if (entries?.length) {
        const handler = entries[0].handler;
        const relatedExistingEntries = await handler.list({
          [modelKey]: { eq: entryId }
        });

        if (method === 'delete') {
          for (let relatedExistingEntry of relatedExistingEntries) {
            this.logger.info(
              `[${this.modelName} processHasManyRelations ${method}] Deleting related entry`,
              relatedExistingEntry[handler.primaryKey],
              {
                modelKey,
                entryId,
                relatedExistingEntries,
                relatedExistingEntry
              }
            );
            await handler.delete(
              {
                [handler.primaryKey]: relatedExistingEntry[handler.primaryKey]
              },
              true
            );
          }
          return;
        }

        if (method === 'update') {
          const relatedRawEntriesMap = entries.reduce<Record<string, string>>(
            (all, curr) => ({
              ...all,
              ...keyBy(
                curr.relatedRawEntries,
                (item) => curr.handler.transform(item)[curr.handler.primaryKey]
              )
            }),
            {}
          );
          const entriesToDelete = relatedExistingEntries.filter(
            (entry: any) => !relatedRawEntriesMap[entry[handler.primaryKey]]
          );
          for (let relatedExistingEntry of entriesToDelete) {
            this.logger.info(
              `[${this.modelName} processHasManyRelations ${method}] Deleting related entry`,
              relatedExistingEntry[handler.primaryKey],
              {
                modelKey,
                entryId,
                entries,
                relatedExistingEntries,
                relatedExistingEntry,
                relatedRawEntriesMap,
                entriesToDelete
              }
            );
            await entries[0].handler.delete(
              {
                [handler.primaryKey]: relatedExistingEntry[handler.primaryKey]
              },
              true
            );
          }
        }

        for (let { relatedRawEntries, handler, sourceKey } of entries) {
          for (let relatedRawEntry of relatedRawEntries) {
            const extraProps = { [modelKey]: entryId };
            this.logger.info(
              `[${this.modelName} processHasManyRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
              { relatedRawEntry, extraProps }
            );
            await handler.upsert(relatedRawEntry, extraProps);
          }
        }
      }
    };

    let mergedRelationships: Record<
      string,
      { relatedRawEntries: any[]; sourceKey: string; handler: SyncHandler }[]
    > = {};

    for (let sourceKey in this.relationships.hasMany) {
      const { modelKey, handler } = this.relationships.hasMany[sourceKey];
      const relatedRawEntries = coerceArray(rawEntry[sourceKey]);
      mergedRelationships[modelKey] = [
        ...(mergedRelationships[modelKey] ?? []),
        {
          handler,
          sourceKey,
          relatedRawEntries
        }
      ];
    }

    this.logger.info(
      `[${this.modelName} processHasManyRelations ${method}] Merging relationship with similar modelKey`,
      mergedRelationships
    );

    for (let modelKey in mergedRelationships) {
      const mergedRelationship = mergedRelationships[modelKey];
      if (modelKey && mergedRelationship && mergedRelationship.length) {
        await process(modelKey, mergedRelationship);
      }
    }
  }

  async listRelations(
    relationName: string,
    modelKey: string,
    targetKey: string,
    entryId: string,
    nextToken?: string | null
  ): Promise<any[]> {
    this.logger.info(
      `[${this.modelName} relations list] Listing relationship entries:`,
      {
        relationName,
        modelKey,
        targetKey,
        entryId
      }
    );

    const response = (
      await runGraphqlQuery(
        this.queryForListRelation(relationName, [modelKey, targetKey]),
        this.logger,
        {
          filter: {
            [modelKey]: { eq: entryId }
          },
          nextToken
        }
      )
    )[`list${pluralize(relationName)}`];

    const newNextToken = response.nextToken;

    const items = response.items;

    this.logger.info(
      `[${this.modelName} relations list] Listed:`,
      response.items
    );

    if (newNextToken) {
      this.logger.info(
        `[${this.modelName} relations list] Next Token, Fetching next page:`,
        newNextToken
      );
      const newItems = await this.listRelations(
        relationName,
        modelKey,
        targetKey,
        entryId,
        newNextToken
      );
      return [...items, ...newItems];
    }

    return items;
  }

  async processManyToManyRelations(
    method: 'create' | 'update' | 'delete',
    {
      rawEntry,
      response
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
      response?: any;
    } = {}
  ) {
    if (!Object.keys(this.relationships.manyToMany ?? {}).length) {
      return;
    }
    this.logger.info(
      `[${this.modelName} Starting processManyToManyRelations ${method}]`,
      {
        rawEntry,
        response
      }
    );
    const entryId = response[this.primaryKey];
    const process = async (
      modelKey: string,
      entries: {
        relatedRawEntries: any[];
        sourceKey: string;
        targetKey: string;
        relationName: string;
        handler: SyncHandler;
      }[]
    ) => {
      if (entries?.length) {
        const relationshipEntries = await this.listRelations(
          entries[0].relationName,
          modelKey,
          entries[0].targetKey,
          entryId
        );

        if (method === 'delete') {
          for (let relationshipEntry of relationshipEntries) {
            this.logger.info(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting relationship`,
              relationshipEntry.id,
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry
              }
            );
            await runGraphqlQuery(
              this.queryForDeleteRelation(entries[0].relationName),
              this.logger,
              {
                input: { id: relationshipEntry.id }
              }
            );
          }
          return;
        }

        if (method === 'update') {
          const relatedRawEntriesMap = entries.reduce<Record<string, string>>(
            (all, curr) => ({
              ...all,
              ...keyBy(
                curr.relatedRawEntries,
                (item) => curr.handler.transform(item)[curr.handler.primaryKey]
              )
            }),
            {}
          );
          const entriesToDelete = relationshipEntries.filter(
            (entry: any) => !relatedRawEntriesMap[entry[entries[0].targetKey]]
          );
          for (let relationshipEntry of entriesToDelete) {
            this.logger.info(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting related entry`,
              relationshipEntry.id,
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry,
                relatedRawEntriesMap,
                entriesToDelete
              }
            );
            await runGraphqlQuery(
              this.queryForDeleteRelation(entries[0].relationName),
              this.logger,
              {
                input: { id: relationshipEntry.id }
              }
            );
          }
        }

        for (let {
          relatedRawEntries,
          handler,
          sourceKey,
          targetKey,
          relationName
        } of entries) {
          for (let relatedRawEntry of relatedRawEntries) {
            this.logger.info(
              `[${this.modelName} processManyToManyRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
              relatedRawEntry
            );
            const relatedResponse = await handler.upsert(relatedRawEntry);

            const existingRelationshipEntry = relationshipEntries.find(
              (relationshipEntry: any) =>
                relationshipEntry[modelKey] === entryId &&
                relationshipEntry[targetKey] ===
                  relatedResponse[handler.primaryKey]
            );
            const relationshipEntry = {
              [modelKey]: entryId,
              [targetKey]: relatedResponse[handler.primaryKey],
              ...(existingRelationshipEntry
                ? { id: existingRelationshipEntry.id }
                : {})
            };
            this.logger.info(
              `[${this.modelName} processManyToManyRelations ${method}] Upserting relationship, Relationship Key: ${sourceKey}`,
              {
                modelKey,
                entryId,
                relatedRawEntries,
                relationshipEntries,
                relationshipEntry
              }
            );
            await runGraphqlQuery(
              existingRelationshipEntry
                ? this.queryForUpdateRelation(relationName)
                : this.queryForCreateRelation(relationName),
              this.logger,
              {
                input: relationshipEntry
              }
            );
          }
        }
      }
    };

    let mergedRelationships: Record<
      string,
      {
        relatedRawEntries: any[];
        sourceKey: string;
        targetKey: string;
        relationName: string;
        handler: SyncHandler;
      }[]
    > = {};

    for (let sourceKey in this.relationships.manyToMany) {
      const { modelKey, targetKey, relationName, handler } =
        this.relationships.manyToMany[sourceKey];
      const relatedRawEntries = coerceArray(rawEntry[sourceKey]);
      mergedRelationships[modelKey] = [
        ...(mergedRelationships[modelKey] ?? []),
        {
          handler,
          sourceKey,
          targetKey,
          relationName,
          relatedRawEntries
        }
      ];
    }

    this.logger.info(
      `[${this.modelName} processManyToManyRelations ${method}] Merging relationship with similar modelKey`,
      mergedRelationships
    );

    for (let modelKey in mergedRelationships) {
      const mergedRelationship = mergedRelationships[modelKey];
      if (modelKey && mergedRelationship?.length) {
        await process(modelKey, mergedRelationship);
      }
    }
  }

  get queryReturnFields() {
    return generateGraphQLQuery([
      this.primaryKey,
      ...(this.appSyncModel.selectionSet ?? [])
    ]);
  }

  get queryForGet() {
    return `query get${this.modelName}($${this.primaryKey}: ${this.primaryKeyType}!) {
      get${this.modelName}(${this.primaryKey}: $${this.primaryKey}) {
        ${this.queryReturnFields}
      }
    }`;
  }

  get queryForList() {
    return `query list${pluralize(this.modelName)}($filter: Model${
      this.modelName
    }FilterInput, $nextToken: String) {
      list${pluralize(
        this.modelName
      )}(filter: $filter, limit: 1000, nextToken: $nextToken) {
        items {
           ${this.queryReturnFields}
        }
        nextToken
      }
    }`;
  }

  get queryForCreate() {
    return `mutation create${this.modelName}($input: Create${this.modelName}Input!) {
      create${this.modelName}(input: $input) {
        ${this.queryReturnFields}
      }
    }`;
  }

  get queryForUpdate() {
    return `mutation update${this.modelName}($input: Update${this.modelName}Input!) {
      update${this.modelName}(input: $input) {
        ${this.queryReturnFields}
      }
    }`;
  }

  get queryForDelete() {
    return `mutation delete${this.modelName}($input: Delete${this.modelName}Input!) {
      delete${this.modelName}(input: $input) {
        ${this.queryReturnFields}
      }
    }`;
  }

  queryForListRelation(relationName: string, fields: string[]) {
    return `query list${pluralize(
      relationName
    )}($filter: Model${relationName}FilterInput, $nextToken: String) {
      list${pluralize(
        relationName
      )}(filter: $filter, limit: 1000, $nextToken: String) {
        items {
           ${['id', ...fields].join('\n')}
        }
        nextToken
      }
    }`;
  }

  queryForDeleteRelation(relationName: string) {
    return `mutation delete${relationName}($input: Delete${relationName}Input!) {
      delete${relationName}(input: $input) {
        id
      }
    }`;
  }

  queryForCreateRelation(relationName: string) {
    return `mutation create${relationName}($input: Create${relationName}Input!) {
      create${relationName}(input: $input) {
        id
      }
    }`;
  }

  queryForUpdateRelation(relationName: string) {
    return `mutation update${relationName}($input: Update${relationName}Input!) {
      update${relationName}(input: $input) {
        id
      }
    }`;
  }
}
