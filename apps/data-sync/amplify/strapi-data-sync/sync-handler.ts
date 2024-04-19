import pluralize from "pluralize";
import { coerceArray } from "../utils/coerce-array";
import { keyBy } from "../utils/key-by";
import { runGraphqlQuery } from "../utils/run-graphql-query";
import { Relationships } from "./types";

export class SyncHandler {
  modelName: string;
  relationships: Relationships;

  constructor(modelName: string, relationships: Relationships = {}) {
    this.modelName = modelName;
    this.relationships = relationships;
  }

  transformRawEntry(entry: any): any {
    return entry;
  }

  transform(entry: any): any {
    return entry;
  }

  async fetch(id: string) {
    try {
      console.log(`[${this.modelName} fetch] Fetching ID:`, id);
      const response = (await runGraphqlQuery(this.queryForGet, { id }))[
        `get${this.modelName}`
      ];
      console.log(`[${this.modelName} fetch] Fetched:`, response);
      return response;
    } catch (error) {
      console.error(`[${this.modelName} fetch] Error fetching:`, error);
      return undefined;
    }
  }

  async list(filter: any) {
    try {
      console.log(`[${this.modelName} list] Listing filters:`, filter);
      const response = (await runGraphqlQuery(this.queryForList, { filter }))[
        `list${pluralize(this.modelName)}`
      ]["items"];
      console.log(`[${this.modelName} list] Listed:`, response);
      return response;
    } catch (error) {
      console.error(`[${this.modelName} list] Error listing:`, error);
      return undefined;
    }
  }

  async delete(rawEntryInput: any, ignoreTransform?: boolean) {
    const rawEntry = ignoreTransform
      ? rawEntryInput
      : this.transformRawEntry(rawEntryInput);
    const transformedEntry = ignoreTransform
      ? { ...rawEntryInput }
      : { ...this.transform(rawEntry) };
    const existingEntry = await this.fetch(transformedEntry.id);
    console.log(`[${this.modelName} Starting delete]`, {
      transformedEntry,
      existingEntry,
      rawEntry,
      rawEntryInput,
      ignoreTransform,
    });
    try {
      await this.processHasOneRelations("delete", {
        existingEntry,
        rawEntry,
        transformedEntry,
      });
      console.log(
        `[${this.modelName} delete] Deleting entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForDelete, {
          input: {
            id: transformedEntry.id,
            _version: existingEntry._version,
          },
        })
      )[`delete${this.modelName}`];
      console.log(`[${this.modelName} delete] Deleted:`, response);
      await this.processHasManyRelations("delete", {
        existingEntry,
        rawEntry,
        transformedEntry,
        response,
      });
      await this.processManyToManyRelations("delete", {
        existingEntry,
        rawEntry,
        transformedEntry,
        response,
      });
      return response;
    } catch (error) {
      console.error(`[${this.modelName} delete] Error deleting:`, error);
      return undefined;
    }
  }

  async update(
    rawEntry: any,
    {
      existingEntry,
      transformedEntry,
    }: { existingEntry: any; transformedEntry: any },
  ) {
    try {
      await this.processHasOneRelations("update", {
        existingEntry,
        rawEntry,
        transformedEntry,
      });
      console.log(
        `[${this.modelName} update] Updating entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForUpdate, {
          input: { ...transformedEntry, _version: existingEntry._version },
        })
      )[`update${this.modelName}`];
      console.log(`[${this.modelName} update] Updated:`, response);
      await this.processHasManyRelations("update", {
        existingEntry,
        rawEntry,
        transformedEntry,
        response,
      });
      await this.processManyToManyRelations("update", {
        existingEntry,
        rawEntry,
        transformedEntry,
        response,
      });
      return response;
    } catch (error) {
      console.error(`[${this.modelName} update] Error updating:`, error);
      return undefined;
    }
  }

  async create(rawEntry: any, { transformedEntry }: { transformedEntry: any }) {
    try {
      await this.processHasOneRelations("create", {
        rawEntry,
        transformedEntry,
      });
      console.log(
        `[${this.modelName} create] Creating entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForCreate, { input: transformedEntry })
      )[`create${this.modelName}`];
      console.log(`[${this.modelName} create] Created:`, response);
      await this.processHasManyRelations("create", {
        rawEntry,
        transformedEntry,
        response,
      });
      await this.processManyToManyRelations("create", {
        rawEntry,
        transformedEntry,
        response,
      });
      return response;
    } catch (error) {
      console.error(`[${this.modelName} create] Error creating:`, error);
      return undefined;
    }
  }

  async upsert(rawEntryInput: any, extraProps: any = {}) {
    const rawEntry = this.transformRawEntry(rawEntryInput);
    const transformedEntry = {
      ...this.transform(rawEntry),
      ...extraProps,
    };
    const existingEntry = await this.fetch(transformedEntry.id);
    console.log(`[${this.modelName} Starting upsert]`, {
      transformedEntry,
      existingEntry,
      rawEntry,
      rawEntryInput,
      extraProps,
    });
    try {
      return existingEntry
        ? this.update(rawEntry, { existingEntry, transformedEntry })
        : this.create(rawEntry, { transformedEntry });
    } catch (error) {
      console.error(
        `[${this.modelName} upsert] failed to upsert entry: ${error}`,
      );
      return undefined;
    }
  }

  async processHasOneRelations(
    method: "create" | "update" | "delete",
    {
      existingEntry,
      rawEntry,
      transformedEntry,
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
    } = {},
  ) {
    if (!Object.keys(this.relationships.hasOne ?? {}).length) {
      return;
    }
    console.log(
      `[${this.modelName} Starting processHasOneRelations ${method}]`,
      {
        existingEntry,
        rawEntry,
        transformedEntry,
      },
    );
    for (let sourceKey in this.relationships.hasOne) {
      const { targetKey, handler } = this.relationships.hasOne[sourceKey];
      const relatedRawEntry = rawEntry[sourceKey];
      const relatedExistingEntryId = existingEntry?.[targetKey];

      if (method === "delete") {
        if (relatedExistingEntryId) {
          console.log(
            `[${this.modelName} processHasOneRelations ${method}] Deleting related entry, Relationship Key: ${sourceKey}`,
            {
              targetKey,
              relatedRawEntry,
              relatedExistingEntryId,
            },
          );
          await handler.delete({ id: relatedExistingEntryId }, true);
          transformedEntry[targetKey] = null;
        }
        return;
      }

      const relatedEntryId = relatedRawEntry
        ? handler.transform(relatedRawEntry).id
        : undefined;

      if (
        method === "update" &&
        relatedExistingEntryId &&
        (!relatedEntryId || relatedEntryId !== relatedExistingEntryId)
      ) {
        console.log(
          `[${this.modelName} processHasOneRelations ${method}] Deleting related entry, Relationship Key: ${sourceKey}`,
          relatedExistingEntryId,
        );
        await handler.delete({ id: relatedExistingEntryId }, true);
        transformedEntry[targetKey] = null;
      }

      if (relatedRawEntry) {
        console.log(
          `[${this.modelName} processHasOneRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
          relatedRawEntry,
        );
        const relatedEntry = await handler.upsert(relatedRawEntry);
        transformedEntry[targetKey] = relatedEntry.id;
      }
    }
  }

  async processHasManyRelations(
    method: "create" | "update" | "delete",
    {
      rawEntry,
      response,
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
      response?: any;
    } = {},
  ) {
    if (!Object.keys(this.relationships.hasMany ?? {}).length) {
      return;
    }
    console.log(
      `[${this.modelName} Starting processHasManyRelations ${method}]`,
      {
        rawEntry,
        response,
      },
    );
    const entryId = response.id;

    const process = async (
      modelKey: string,
      entries: {
        relatedRawEntries: any[];
        sourceKey: string;
        handler: SyncHandler;
      }[],
    ) => {
      if (entries?.length) {
        const relatedExistingEntries = await entries[0].handler.list({
          [modelKey]: { eq: entryId },
        });

        if (method === "delete") {
          for (let relatedExistingEntry of relatedExistingEntries) {
            console.log(
              `[${this.modelName} processHasManyRelations ${method}] Deleting related entry`,
              relatedExistingEntry.id,
              {
                modelKey,
                entryId,
                relatedExistingEntries,
                relatedExistingEntry,
              },
            );
            await entries[0].handler.delete(
              { id: relatedExistingEntry.id },
              true,
            );
          }
          return;
        }

        if (method === "update") {
          const relatedRawEntriesMap = entries.reduce<Record<string, string>>(
            (all, curr) => ({
              ...all,
              ...keyBy(
                curr.relatedRawEntries,
                (item) => curr.handler.transform(item).id,
              ),
            }),
            {},
          );
          const entriesToDelete = relatedExistingEntries.filter(
            (entry: any) => !relatedRawEntriesMap[entry.id],
          );
          for (let relatedExistingEntry of entriesToDelete) {
            console.log(
              `[${this.modelName} processHasManyRelations ${method}] Deleting related entry`,
              relatedExistingEntry.id,
              {
                modelKey,
                entryId,
                entries,
                relatedExistingEntries,
                relatedExistingEntry,
                relatedRawEntriesMap,
                entriesToDelete,
              },
            );
            await entries[0].handler.delete(
              { id: relatedExistingEntry.id },
              true,
            );
          }
        }

        for (let { relatedRawEntries, handler, sourceKey } of entries) {
          for (let relatedRawEntry of relatedRawEntries) {
            const extraProps = { [modelKey]: entryId };
            console.log(
              `[${this.modelName} processHasManyRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
              { relatedRawEntry, extraProps },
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
          relatedRawEntries,
        },
      ];
    }

    console.log(
      `[${this.modelName} processHasManyRelations ${method}] Merging relationship with similar modelKey`,
      mergedRelationships,
    );

    for (let modelKey in mergedRelationships) {
      const mergedRelationship = mergedRelationships[modelKey];
      if (modelKey && mergedRelationship && mergedRelationship.length) {
        await process(modelKey, mergedRelationship);
      }
    }
  }

  async processManyToManyRelations(
    method: "create" | "update" | "delete",
    {
      rawEntry,
      response,
    }: {
      existingEntry?: any;
      rawEntry?: any;
      transformedEntry?: any;
      response?: any;
    } = {},
  ) {
    if (!Object.keys(this.relationships.manyToMany ?? {}).length) {
      return;
    }
    console.log(
      `[${this.modelName} Starting processManyToManyRelations ${method}]`,
      {
        rawEntry,
        response,
      },
    );
    const entryId = response.id;
    const process = async (
      modelKey: string,
      entries: {
        relatedRawEntries: any[];
        sourceKey: string;
        targetKey: string;
        relationName: string;
        handler: SyncHandler;
      }[],
    ) => {
      if (entries?.length) {
        const relationshipEntries = (
          await runGraphqlQuery(
            this.queryForListRelation(entries[0].relationName, [
              modelKey,
              entries[0].targetKey,
            ]),
            {
              filter: {
                [modelKey]: { eq: entryId },
              },
            },
          )
        )[`list${pluralize(entries[0].relationName)}`]["items"];

        if (method === "delete") {
          for (let relationshipEntry of relationshipEntries) {
            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting related entry`,
              relationshipEntry[entries[0].targetKey],
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry,
              },
            );
            await entries[0].handler.delete(
              { id: relationshipEntry[entries[0].targetKey] },
              true,
            );

            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting relationship`,
              relationshipEntry.id,
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry,
              },
            );
            await runGraphqlQuery(
              this.queryForDeleteRelation(entries[0].relationName),
              {
                input: { id: relationshipEntry.id },
              },
            );
          }
          return;
        }

        if (method === "update") {
          const relatedRawEntriesMap = entries.reduce<Record<string, string>>(
            (all, curr) => ({
              ...all,
              ...keyBy(
                curr.relatedRawEntries,
                (item) => curr.handler.transform(item).id,
              ),
            }),
            {},
          );
          const entriesToDelete = relationshipEntries.filter(
            (entry: any) => !relatedRawEntriesMap[entry[entries[0].targetKey]],
          );
          for (let relationshipEntry of entriesToDelete) {
            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting related entry`,
              relationshipEntry[entries[0].targetKey],
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry,
                relatedRawEntriesMap,
                entriesToDelete,
              },
            );
            await entries[0].handler.delete(
              { id: relationshipEntry[entries[0].targetKey] },
              true,
            );

            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Deleting related entry`,
              relationshipEntry.id,
              {
                modelKey,
                entryId,
                entries,
                relationshipEntries,
                relationshipEntry,
                relatedRawEntriesMap,
                entriesToDelete,
              },
            );
            await runGraphqlQuery(
              this.queryForDeleteRelation(entries[0].relationName),
              {
                input: { id: relationshipEntry.id },
              },
            );
          }
        }

        for (let {
          relatedRawEntries,
          handler,
          sourceKey,
          targetKey,
          relationName,
        } of entries) {
          for (let relatedRawEntry of relatedRawEntries) {
            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Upserting related entry, Relationship Key: ${sourceKey}`,
              relatedRawEntry,
            );
            const relatedResponse = await handler.upsert(relatedRawEntry);

            const existingRelationshipEntry = relationshipEntries.find(
              (relationshipEntry: any) =>
                relationshipEntry[modelKey] === entryId &&
                relationshipEntry[targetKey] === relatedResponse.id,
            );
            const relationshipEntry = {
              [modelKey]: entryId,
              [targetKey]: relatedResponse.id,
              ...(existingRelationshipEntry
                ? { id: existingRelationshipEntry.id }
                : {}),
            };
            console.log(
              `[${this.modelName} processManyToManyRelations ${method}] Upserting relationship, Relationship Key: ${sourceKey}`,
              {
                modelKey,
                entryId,
                relatedRawEntries,
                relationshipEntries,
                relationshipEntry,
              },
            );
            await runGraphqlQuery(
              existingRelationshipEntry
                ? this.queryForUpdateRelation(relationName)
                : this.queryForCreateRelation(relationName),
              {
                input: relationshipEntry,
              },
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
          relatedRawEntries,
        },
      ];
    }

    console.log(
      `[${this.modelName} processManyToManyRelations ${method}] Merging relationship with similar modelKey`,
      mergedRelationships,
    );

    for (let modelKey in mergedRelationships) {
      const mergedRelationship = mergedRelationships[modelKey];
      if (modelKey && mergedRelationship?.length) {
        await process(modelKey, mergedRelationship);
      }
    }
  }

  get queryReturnFields() {
    return [
      "id",
      "_version",
      ...Object.values(this.relationships.hasOne ?? {}).map(
        (relationship) => relationship.targetKey,
      ),
    ].join("\n");
  }

  get queryForGet() {
    return `query get${this.modelName}($id: ID!) {
      get${this.modelName}(id: $id) {
        ${this.queryReturnFields}
      }
    }`;
  }

  get queryForList() {
    return `query list${pluralize(this.modelName)}($filter: Model${
      this.modelName
    }FilterInput) {
      list${pluralize(this.modelName)}(filter: $filter, limit: 1000) {
        items {
           ${this.queryReturnFields}
        }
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
      relationName,
    )}($filter: Model${relationName}FilterInput) {
      list${pluralize(relationName)}(filter: $filter, limit: 1000) {
        items {
           ${["id", "_version", ...fields].join("\n")}
        }
      }
    }`;
  }

  queryForDeleteRelation(relationName: string) {
    return `mutation delete${relationName}($input: Delete${relationName}Input!) {
      delete${relationName}(input: $input) {
        id
        _version
      }
    }`;
  }

  queryForCreateRelation(relationName: string) {
    return `mutation create${relationName}($input: Create${relationName}Input!) {
      create${relationName}(input: $input) {
        id
        _version
      }
    }`;
  }

  queryForUpdateRelation(relationName: string) {
    return `mutation update${relationName}($input: Update${relationName}Input!) {
      update${relationName}(input: $input) {
        id
        _version
      }
    }`;
  }
}
