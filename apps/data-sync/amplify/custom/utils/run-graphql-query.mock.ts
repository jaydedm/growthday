const extractFunctionName = (str: string): string => {
  const pattern = /(?:mutation|query)\s+\w+\((?:.|\s)*?\)\s*{\s*(\w+)(\w+)/;
  const match = str.match(pattern);
  return match ? match[1] + match[2] : "";
};

export async function runGraphqlQuery(
  query: string,
  variables: Record<string, any> = {},
) {
  const functionName = extractFunctionName(query);

  console.log("Running GraphQL Query:", {
    query: query.trim(),
    variables,
    functionName,
  });

  const data = {
    [functionName]: query.trim().startsWith("query")
      ? variables
      : variables.input,
  } as any;

  console.log("GraphQL query response received", data);

  return data;
}
