import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";

import { Client } from "@opensearch-project/opensearch";
// @ts-ignore
import { AwsSigv4Signer } from "@opensearch-project/opensearch/aws-v3";
import { defaultProvider } from "@aws-sdk/credential-provider-node";

const ssmClient = new SSMClient();

type Nullable<T> = T | null | undefined;

export type SearchArguments = {
  query?: Nullable<string>;
  size?: Nullable<number>;
  from?: Nullable<number>;
  type?: Nullable<string>[] | null
  fields?: Nullable<string>[] | null;
  sortDirections?: Nullable<string>[] | null;
  sortFields?: Nullable<string>[] | null;
};

export type BaseSearchOptions = {
  collectionName: string;
  modelName: string;
  defaultFields: string[];
  searchArguments?: SearchArguments;
  region: string;
};

export type BaseSearchResult<DataType = any> = {
  items: DataType[];
  total: number;
};

export async function baseSearch<DataType = any>({
  collectionName,
  modelName,
  defaultFields,
  searchArguments,
  region,
}: BaseSearchOptions): Promise<BaseSearchResult<DataType>> {
  try {
    const command = new GetParameterCommand({
      Name: `/${collectionName}/opensearch/endpoint`,
    });
    const { Parameter } = await ssmClient.send(command);
    const endpoint = Parameter?.Value;
    console.log("[Search Endpoint]: ", endpoint);

    if (!endpoint) {
      throw new Error("Search is not available!");
    }

    const client = new Client({
      ...AwsSigv4Signer({
        region,
        service: "aoss",
        getCredentials: () => {
          const credentialsProvider = defaultProvider();
          return credentialsProvider();
        },
      }),
      node: endpoint,
    });

    console.log("[Arguments]: ", JSON.stringify(searchArguments ?? {}));

    const { query, size, type, fields, sortDirections, from, sortFields } =
      searchArguments ?? {};

    const getFilter = () => {
      if (type?.length) {
        return [
          {
            terms: {
              type: type
            }
          }
        ]
      }

      return []
    }

    const getQuery = () => {
      if (query) {
        return [{
          multi_match: {
            query,
            fields: fields?.length ? fields : defaultFields,
          }
        }]
      }

      return [{
        match_all: {}
      }]
    }

    const body = {
      ...(size ? { size } : {}),
      ...(from ? { from } : {}),
      ...({
        query: {
          bool: {
            must: getQuery(),
            filter: getFilter()
          }
        }
      }),
      ...(sortFields?.length
        ? {
            sort: sortFields
              .map((sortField, index) =>
                sortField
                  ? {
                      [sortField]: {
                        order: sortDirections?.[index] || "ASC",
                      },
                    }
                  : null,
              )
              .filter(Boolean),
          }
        : {}),
    };

    console.log({body})

    const response = await client.search({
      index: modelName.toLowerCase(),
      body,
    });

    console.log("[Data]: ", JSON.stringify(response));

    const items: DataType[] = response.body.hits.hits.map(
      (hit: any) => hit._source,
    );
    const total = response.body.hits.total.value || 0;

    return {
      items,
      total,
    };
  } catch (error) {
    console.error("search entities error", error);
    throw error;
  }
}
