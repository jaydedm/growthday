import { Types } from '@graphql-codegen/plugin-helpers';
import {
  ClientSideBasePluginConfig,
  ClientSideBaseVisitor,
  getConfigValue,
  LoadedFragment,
  NamingConvention,
} from '@graphql-codegen/visitor-plugin-common';
import autoBind from 'auto-bind';
import {
  DefinitionNode,
  FragmentDefinitionNode,
  GraphQLSchema,
  Kind,
  OperationDefinitionNode,
  OperationTypeNode,
} from 'graphql';
import { TypeScriptDocumentNodesRawPluginConfig } from './index';

export interface TypeScriptDocumentNodesPluginConfig
  extends ClientSideBasePluginConfig {
  namingConvention: NamingConvention;
  transformUnderscore: boolean;
}

function getRootType(operation: OperationTypeNode, schema: GraphQLSchema) {
  switch (operation) {
    case 'query':
      return schema.getQueryType();
    case 'mutation':
      return schema.getMutationType();
    case 'subscription':
      return schema.getSubscriptionType();
  }
  throw new Error(`Unknown operation type: ${operation}`);
}

function isOperationDefinitionNode(
  node: FragmentDefinitionNode | OperationDefinitionNode | DefinitionNode,
): node is OperationDefinitionNode {
  return node.kind === Kind.OPERATION_DEFINITION;
}

export class TypeScriptDocumentNodesVisitor extends ClientSideBaseVisitor<
  TypeScriptDocumentNodesRawPluginConfig,
  TypeScriptDocumentNodesPluginConfig
> {
  constructor(
    schema: GraphQLSchema,
    fragments: LoadedFragment[],
    rawConfig: TypeScriptDocumentNodesRawPluginConfig,
    documents: Types.DocumentFile[],
  ) {
    const additionalConfig = {
      documentVariablePrefix: getConfigValue(rawConfig.namePrefix, ''),
      documentVariableSuffix: getConfigValue(rawConfig.nameSuffix, ''),
      fragmentVariablePrefix: getConfigValue(rawConfig.fragmentPrefix, ''),
      fragmentVariableSuffix: getConfigValue(rawConfig.fragmentSuffix, ''),
    };
    super(schema, fragments, rawConfig, additionalConfig, documents);
    autoBind(this);
  }

  protected override _gql(
    node: FragmentDefinitionNode | OperationDefinitionNode,
  ): string {
    let documentStr = super._gql(node).slice(3);
    if (isOperationDefinitionNode(node)) {
      const name = this.convertName(node.name?.value ?? '');
      const type = getRootType(node.operation, this._schema);
      if (type) {
        documentStr += ` as Generated${type.name}<${name}${type.name}Variables, ${name}${type.name}>`;
      }
    }
    return documentStr;
  }

  public override getImports(
    options: { excludeFragments?: boolean } = {},
  ): string[] {
    const imports = super
      .getImports(options)
      .filter((path) => !path.includes('gql'));

    const generatedImportTypes = Array.from(
      new Set(
        this._documents
          .map(({ document }) =>
            document?.definitions.map((definition) => {
              if (isOperationDefinitionNode(definition)) {
                const rootType = getRootType(
                  definition.operation,
                  this._schema,
                );
                if (rootType) {
                  return `Generated${rootType.name}`;
                }
              }
              return undefined;
            }),
          )
          .flat()
          .filter(Boolean) as string[],
      ),
    );

    if (generatedImportTypes.length) {
      imports.push(
        `import { ${generatedImportTypes.join(
          ', ',
        )} } from '@aws-amplify/api-graphql';`,
      );
    }

    return imports;
  }
}
