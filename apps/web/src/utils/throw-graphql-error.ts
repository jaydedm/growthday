import { GraphQLFormattedError } from 'graphql';

export function throwGraphqlError(
  errors: GraphQLFormattedError[] | undefined | null
) {
  if (errors?.length) {
    console.error(errors);
    throw new Error(errors.map((err) => err.message).join(', '));
  }
}
