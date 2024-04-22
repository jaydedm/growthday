import { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: ['amplify_shim.graphql', 'schema.graphql'],
  documents: ['src/**/*.graphql'],
  generates: {
    './src/API.ts': {
      plugins: ['typescript'],
      config: {
        declarationKind: 'interface',
      },
    },
    src: {
      preset: 'near-operation-file',
      presetConfig: {
        extension: '.generated.ts',
        baseTypesPath: '~@/API',
      },
      plugins: ['typescript-operations', 'amplify-document-nodes'],
      config: {
        declarationKind: 'interface',
        fragmentVariableSuffix: '',
        scalars: {
          AWSURL: 'string',
          AWSDate: 'string',
          AWSDateTime: 'string',
          AWSJSON: 'string',
        },
      },
    },
  },
};
export default config;
