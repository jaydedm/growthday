import { generateGraphQLQuery } from '../../strapi-data-sync/functions/sqs/utils/generate-graphql-query';

// Generates a GraphQL mutation query string for creating an entity of the specified model
export function getQueryForCreate(modelName: string): string {
  return `mutation create${modelName}($input: Create${modelName}Input!) {
      create${modelName}(input: $input) {
        ${getQueryReturnFields('id')}
      }
    }`;
}

// Generates a GraphQL query string for the return fields, including the specified primary key
export function getQueryReturnFields(primaryKey: string) {
  return generateGraphQLQuery([primaryKey]);
}
