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
      console.log(`[fetch ${this.modelName}] Fetching ID:`, id);
      const response = (await runGraphqlQuery(this.queryForGet, { id }))[
        `get${this.modelName}`
      ];
      console.log(`[fetch ${this.modelName}] Fetched:`, response);
      return response;
    } catch (error) {
      console.log(`[fetch ${this.modelName}] Error fetching:`, error);
      return undefined;
    }
  }

  async list(filter: any) {
    try {
      console.log(`[list ${this.modelName}] Listing filters:`, filter);
      const response = (await runGraphqlQuery(this.queryForList, { filter }))[
        `list${pluralize(this.modelName)}`
      ]["items"];
      console.log(`[list ${this.modelName}] Listed:`, response);
      return response;
    } catch (error) {
      console.log(`[list ${this.modelName}] Error listing:`, error);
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
    try {
      await this.processHasOneRelations("delete", {
        existingEntry,
        rawEntry,
        transformedEntry,
      });
      console.log(
        `[delete ${this.modelName}] Deleting entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForDelete, {
          input: { id: transformedEntry.id },
        })
      )[`delete${this.modelName}`];
      console.log(`[delete ${this.modelName}] Deleted:`, response);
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
      console.log(`[delete ${this.modelName}] Error deleting:`, error);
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
        `[update ${this.modelName}] Updating entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForUpdate, { input: transformedEntry })
      )[`update${this.modelName}`];
      console.log(`[update ${this.modelName}] Updated:`, response);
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
      console.log(`[update ${this.modelName}] Error updating:`, error);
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
        `[create ${this.modelName}] Creating entry:`,
        transformedEntry,
      );
      const response = (
        await runGraphqlQuery(this.queryForCreate, { input: transformedEntry })
      )[`create${this.modelName}`];
      console.log(`[create ${this.modelName}] Created:`, response);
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
      console.log(`[create ${this.modelName}] Error creating:`, error);
      return undefined;
    }
  }

  async upsert(rawEntryInput: any, extraProps: any = {}) {
    const rawEntry = this.transformRawEntry(rawEntryInput);
    console.log(`a peep at the rawEntry: ${rawEntry}`)
    const transformedEntry = {
      ...this.transform(rawEntry),
      ...extraProps,
    };
    const existingEntry = await this.fetch(transformedEntry.id);
    try {
      return existingEntry
        ? this.update(rawEntry, { existingEntry, transformedEntry })
        : this.create(rawEntry, { transformedEntry });
    } catch (error) {
      console.log(`failed to update existing entry: ${error}`)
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
    for (let sourceKey in this.relationships.hasOne) {
      const { targetKey, handler } = this.relationships.hasOne[sourceKey];
      const relatedRawEntry = rawEntry[sourceKey];
      const relatedExistingEntryId = existingEntry?.[targetKey];

      if (method === "delete") {
        if (relatedExistingEntryId) {
          console.log(
            `[processHasOneRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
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
          `[processHasOneRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
          relatedExistingEntryId,
        );
        await handler.delete({ id: relatedExistingEntryId }, true);
        transformedEntry[targetKey] = null;
      }

      if (relatedRawEntry) {
        console.log(
          `[processHasOneRelations ${method} ${this.modelName}] Upserting related entry, Relationship Key: ${sourceKey}`,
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
    for (let sourceKey in this.relationships.hasMany) {
      const { modelKey, handler } = this.relationships.hasMany[sourceKey];
      const entryId = response.id;
      const relatedRawEntries = coerceArray(rawEntry[sourceKey]);

      const relatedExistingEntries = await handler.list({
        [modelKey]: { eq: entryId },
      });

      if (method === "delete") {
        for (let relatedExistingEntry of relatedExistingEntries) {
          console.log(
            `[processHasManyRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
            relatedExistingEntry.id,
          );
          await handler.delete({ id: relatedExistingEntry.id }, true);
        }
        return;
      }

      if (method === "update") {
        const relatedRawEntriesMap = keyBy(
          relatedRawEntries,
          (item) => handler.transform(item).id,
        );
        const entriesToDelete = relatedExistingEntries.filter(
          (entry: any) => !relatedRawEntriesMap[entry.id],
        );
        for (let relatedExistingEntry of entriesToDelete) {
          console.log(
            `[processHasManyRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
            relatedExistingEntry.id,
          );
          await handler.delete({ id: relatedExistingEntry.id }, true);
        }
      }

      for (let relatedRawEntry of relatedRawEntries) {
        const extraProps = { [modelKey]: entryId };
        console.log(
          `[processHasManyRelations ${method} ${this.modelName}] Upserting related entry, Relationship Key: ${sourceKey}`,
          { relatedRawEntry, extraProps },
        );
        await handler.upsert(relatedRawEntry, extraProps);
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
    for (let sourceKey in this.relationships.manyToMany) {
      const { modelKey, targetKey, relationName, handler } =
        this.relationships.manyToMany[sourceKey];
      const entryId = response.id;
      const relatedRawEntries = coerceArray(rawEntry[sourceKey]);

      const relationshipEntries = (
        await runGraphqlQuery(
          this.queryForListRelation(relationName, [modelKey, targetKey]),
          {
            filter: {
              [modelKey]: { eq: entryId },
            },
          },
        )
      )[`list${pluralize(relationName)}`]["items"];

      if (method === "delete") {
        for (let relationshipEntry of relationshipEntries) {
          console.log(
            `[processManyToManyRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
            relationshipEntry[targetKey],
            relationshipEntry,
          );
          await handler.delete({ id: relationshipEntry[targetKey] }, true);

          console.log(
            `[processManyToManyRelations ${method} ${this.modelName}] Deleting relationship, Relationship Key: ${sourceKey}`,
            relationshipEntry.id,
            relationshipEntry,
          );
          await runGraphqlQuery(this.queryForDeleteRelation(relationName), {
            input: { id: relationshipEntry.id },
          });
        }
        return;
      }

      if (method === "update") {
        const relatedRawEntriesMap = keyBy(
          relatedRawEntries,
          (item) => handler.transform(item).id,
        );
        const entriesToDelete = relationshipEntries.filter(
          (entry: any) => !relatedRawEntriesMap[entry[targetKey]],
        );
        for (let relationshipEntry of entriesToDelete) {
          console.log(
            `[processManyToManyRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
            relationshipEntry[targetKey],
            relationshipEntry,
          );
          await handler.delete({ id: relationshipEntry[targetKey] }, true);

          console.log(
            `[processManyToManyRelations ${method} ${this.modelName}] Deleting related entry, Relationship Key: ${sourceKey}`,
            relationshipEntry.id,
            relationshipEntry,
          );
          await runGraphqlQuery(this.queryForDeleteRelation(relationName), {
            input: { id: relationshipEntry.id },
          });
        }
      }

      for (let relatedRawEntry of relatedRawEntries) {
        console.log(
          `[processManyToManyRelations ${method} ${this.modelName}] Upserting related entry, Relationship Key: ${sourceKey}`,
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
          `[processManyToManyRelations ${method} ${this.modelName}] Upserting relationship, Relationship Key: ${sourceKey}`,
          relationshipEntry,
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

  get queryReturnFields() {
    return [
      "id",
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
           ${["id", ...fields].join("\n")}
        }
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
