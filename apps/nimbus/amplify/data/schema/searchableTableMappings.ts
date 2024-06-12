export const searchableTables = ["Entity", "Note", "Journal"];
export type TableName = (typeof searchableTables)[number];
export const searchableTableMappings: Record<TableName, any> = {
  Entity: {
    entityType: { type: "keyword" },
    title: { type: "text" },
    description: { type: "text" },
    publishAt: { type: "date" },
    validUntil: { type: "date" },
    visibility: { type: "keyword" },
    slugId: { type: "keyword" },
    images: { type: "nested" }
  },
  Note: {
    content: { type: "text" },
    pinned: { type: "boolean" },
    entityType: { type: "keyword" },
    owner: { type: "keyword" },
    entityId: { type: "keyword" }
  },
  Journal: {
    responses: { type: "text" },
    journalType: { type: "keyword" },
    datetime: { type: "date" },
    owner: { type: "keyword" },
    images: { type: "nested" }
  }
};
