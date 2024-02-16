import { runGraphqlQuery } from "../utils/run-graphql-query";

export type PrimaryKey = string | Record<string, string>;
export type RelationshipMap = Record<
  string,
  { targetKey: string; relatedHandler: SyncHandler }
>;

export class SyncHandler {
  modelName: string;
  primaryKeyDef: PrimaryKey;
  relationships: RelationshipMap;

  constructor(
    modelName: string,
    {
      primaryKey = "id",
      relationships = {},
    }: { primaryKey?: PrimaryKey; relationships?: RelationshipMap } = {},
  ) {
    this.modelName = modelName;
    this.primaryKeyDef = primaryKey;
    this.relationships = relationships;
    console.log(
      `[MigrationHandler] Initialized for model: ${modelName} with primaryKey: ${JSON.stringify(
        primaryKey,
      )} and relationships: ${Object.keys(relationships).join(", ")}`,
    );
  }

  async fetchModelById(id: Record<string, string>) {
    console.log(`[fetchModelById] Fetching ${this.modelName} with ID:`, id);
    if (!Object.values(id).every(Boolean)) {
      console.warn(
        `[fetchModelById] Invalid ID provided for ${this.modelName}:`,
        id,
      );
      return undefined;
    }
    try {
      const response = (await runGraphqlQuery(this.queryForGet, id))[
        `get${this.modelName}`
      ];
      console.log(`[fetchModelById] Fetched ${this.modelName}:`, response);
      return response;
    } catch (error) {
      console.error(
        `[fetchModelById] Error fetching ${this.modelName} by ID:`,
        error,
      );
      return undefined;
    }
  }

  async fetchModelByEntry(entry: any) {
    console.log(
      `[fetchModelByEntry] Fetching ${this.modelName} by entry:`,
      entry,
    );
    const input = this.transformEntry(entry);
    return this.fetchModelById(this.extractIdFromEntry(input));
  }

  extractIdFromEntry(entry: any): Record<string, string> {
    const idMap = Object.keys(this.primaryKeyObject).reduce<
      Record<string, string>
    >((acc, key) => {
      acc[key] = entry[key];
      return acc;
    }, {});
    console.log(
      `[extractIdFromEntry] Generated ID for ${this.modelName}:`,
      idMap,
    );
    return idMap;
  }

  async processEntryRelationships(
    entry: any,
    existingEntry: any,
    operationType: "create" | "update",
  ) {
    const transformedEntry = { ...this.transformEntry(entry) };
    for (let relationKey of Object.keys(this.relationships)) {
      const { targetKey, relatedHandler } = this.relationships[relationKey];
      const relationEntry = entry[relationKey];
      console.log(
        `[processEntryRelationships] Processing relationship ${relationKey} for ${this.modelName}`,
        { targetKey, relationEntry },
      );
      if (relationEntry) {
        const relatedEntryResult = await relatedHandler.handleUpsert(
          relationEntry,
          existingEntry && existingEntry[targetKey]
            ? {
                [relatedHandler.primaryKeyDef as string]:
                  existingEntry[targetKey],
              }
            : undefined,
        );
        transformedEntry[targetKey] =
          relatedEntryResult[relatedHandler.primaryKeyDef as string];
      } else if (operationType === "update") {
        await relatedHandler.handleDelete(undefined, {
          [relatedHandler.primaryKeyDef as string]: existingEntry[targetKey],
        });
        transformedEntry[targetKey] = null;
      }
    }
    return transformedEntry;
  }

  async handleUpdate(entry: any, existingEntry: any) {
    console.log(`[handleUpdate] Updating entry for ${this.modelName}`, {
      entry,
      existingEntry,
    });
    const finalEntry = await this.processEntryRelationships(
      entry,
      existingEntry,
      "update",
    );
    console.log(
      `[handleUpdate] Final input for updating ${this.modelName}:`,
      finalEntry,
    );
    const response = (
      await runGraphqlQuery(this.queryForUpdate, { input: finalEntry })
    )[`update${this.modelName}`];
    console.log(`[handleUpdate] Updated ${this.modelName}`, response);
    return response;
  }

  async handleCreate(entry: any) {
    console.log(`[handleCreate] Creating entry for ${this.modelName}`, entry);
    const finalEntry = await this.processEntryRelationships(
      entry,
      null,
      "create",
    );
    console.log(
      `[handleCreate] Final input for creating ${this.modelName}:`,
      finalEntry,
    );
    const response = (
      await runGraphqlQuery(this.queryForCreate, { input: finalEntry })
    )[`create${this.modelName}`];
    console.log(`[handleCreate] Created ${this.modelName}`, response);
    return response;
  }

  async handleUpsert(entry: any, existingId?: Record<string, string>) {
    console.log(
      `[handleUpsert] Upserting entry for model: ${this.modelName}, Existing ID:`,
      existingId,
    );
    const existingEntry = await (existingId
      ? this.fetchModelById(existingId)
      : this.fetchModelByEntry(entry));
    return existingEntry
      ? this.handleUpdate(entry, existingEntry)
      : this.handleCreate(entry);
  }

  async handleDelete(entry?: any, inputId?: Record<string, string>) {
    const input =
      inputId || this.extractIdFromEntry(this.transformEntry(entry));
    console.log(
      `[handleDelete] Deleting entry for model: ${this.modelName}, Input:`,
      input,
    );
    try {
      const deletedEntry = (
        await runGraphqlQuery(this.queryForDelete, { input })
      )[`delete${this.modelName}`];
      console.log(
        `[handleDelete] Deleted entry for model: ${this.modelName}, Input:`,
        input,
      );
      for (let relationKey of Object.keys(this.relationships)) {
        const { targetKey } = this.relationships[relationKey];
        if (deletedEntry && deletedEntry[targetKey]) {
          console.log(
            `[handleDelete] Deleting related entry for model: ${this.modelName}, Relationship Key: ${relationKey}`,
          );
          await this.relationships[relationKey].relatedHandler.handleDelete(
            undefined,
            {
              [this.relationships[relationKey].relatedHandler
                .primaryKeyDef as string]: deletedEntry[targetKey],
            },
          );
        }
      }
    } catch (error) {
      console.error(
        `[handleDelete] Error deleting entry for model: ${this.modelName}, Input:`,
        input,
        error,
      );
    }
  }

  transformEntry(entry: any): any {
    console.log(
      `[transformEntry] Transforming entry for model: ${this.modelName}`,
    );
    return entry;
  }

  get primaryKeyObject() {
    return typeof this.primaryKeyDef === "object"
      ? this.primaryKeyDef
      : { [this.primaryKeyDef]: "ID" };
  }

  get queryInputType() {
    return Object.entries(this.primaryKeyObject)
      .map(([key, type]) => `$${key}: ${type}!`)
      .join(", ");
  }

  get queryInputVariables() {
    return Object.keys(this.primaryKeyObject)
      .map((key) => `${key}: $${key}`)
      .join(", ");
  }

  get querySelectionSet() {
    return [
      ...Object.keys(this.primaryKeyObject),
      ...Object.values(this.relationships).map(
        (relationship) => relationship.targetKey,
      ),
    ].join("\n");
  }

  get queryForGet() {
    return `query get(${this.queryInputType}) { get${this.modelName}(${this.queryInputVariables}) { ${this.querySelectionSet} } }`;
  }

  get queryForCreate() {
    return `mutation create($input: Create${this.modelName}Input!) { create${this.modelName}(input: $input) { ${this.querySelectionSet} } }`;
  }

  get queryForUpdate() {
    return `mutation update($input: Update${this.modelName}Input!) { update${this.modelName}(input: $input) { ${this.querySelectionSet} } }`;
  }

  get queryForDelete() {
    return `mutation delete($input: Delete${this.modelName}Input!) { delete${this.modelName}(input: $input) { ${this.querySelectionSet} } }`;
  }
}
