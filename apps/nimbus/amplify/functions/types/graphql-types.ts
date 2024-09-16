/**
 * Types for generated mutations and queries. When integrated with appsync client,
 * provides the input and output typings to graphql operations
 */

export type AppsyncMutation<InputType, OutputType> = string & {
  __generatedMutationInput: InputType;
  __generatedMutationOutput: OutputType;
};

export type AppsyncQuery<InputType, OutputType> = string & {
  __generatedQueryInput: InputType;
  __generatedQueryOutput: OutputType;
};
