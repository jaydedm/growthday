export const searchableTables = ["Entity", "Note", "Journal"];
export type TableName = (typeof searchableTables)[number];
export const searchableTableMappings: Record<TableName, any> = {
  Entity: {
    template: {
      mappings: {
        properties: {
          type: { type: "keyword" },
          title: { type: "text" },
          description: { type: "text" },
          publishAt: { type: "date" },
          validUntil: { type: "date" },
          visibility: { type: "keyword" },
        },
      },
    },
  },
  Note: {
    template: {
      mappings: {
        properties: {
          content: { type: "text" },
          pinned: { type: "boolean" },
          entityType: { type: "keyword" },
        },
      },
    },
  },
  Journal: {
    template: {
      mappings: {
        properties: {
          responses: { type: "text" },
          type: { type: "keyword" },
          datetime: { type: "date" },
        },
      },
    },
  },
};

export const defaultEntitySearchFields = ["title", "description"];
export const defaultJournalSearchFields = ["responses"];
export const defaultNoteSearchFields = ["content"];
