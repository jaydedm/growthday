export const searchableTables = ["Entity", "Note", "Journal"];
export type TableName = (typeof searchableTables)[number];
export const searchableTableMappings: Record<TableName, any> = {
  Entity: {
    template: {
      mappings: {
        properties: {
          title: { type: "text" },
          type: { type: "keyword" },
          description: { type: "text" },
        },
      },
    },
  },
  Note: {
    template: {
      mappings: {
        properties: {
          content: { type: "text" },
          entityType: { type: "text" },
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
        },
      },
    },
  },
};
