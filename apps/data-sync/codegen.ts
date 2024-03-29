import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: ["amplify_shim.graphql", "schema.graphql"],
  generates: {
    "__generated__/graphql.ts": {
      plugins: ["typescript"],
      config: {
        namingConvention: {
          enumValues: "change-case-all#constantCase",
        },
      },
    },
  },
};

export default config;
