const aws = require("aws-sdk");

/**
 * If env contains 'prod', the environment is considered as production. Otherwise, it defaults to development.
 */
const envName = process.env.ENV?.toLowerCase().endsWith("prod")
  ? "prod"
  : "dev";

const ssm = new aws.SSM({ region: process.env.REGION || "us-east-1" });

/**
 * Cache to store fetched parameters to prevent unnecessary API calls across Lambda invocations.
 */
let cachedParameters = null;

/**
 * Constructs a full parameter name based on the base name and the current environment.
 * @param {string} name - The base name of the parameter to fetch from the Parameter Store.
 * @returns {string} The full parameter name including the environment path.
 * @example
 * // Assuming the environment is 'dev'
 * getParameterName('keycloak-client-secret') // Returns '/amplify/nimbus/function/dev/keycloak-client-secret'
 */
function getParameterName(name) {
  return `/amplify/nimbus/function/${envName}/${name}`;
}

/**
 * Fetches parameters from AWS Parameter Store, utilizing a cache to minimize API calls.
 * @param {string[]} names - An array of base names for the parameters to fetch.
 * @returns {Promise<Record<string, string>>} A promise that resolves to an object containing the fetched parameter values.
 */
async function fetchParameters(names) {
  if (cachedParameters) {
    return cachedParameters;
  }
  const params = {
    Names: names.map(getParameterName),
    WithDecryption: true,
  };
  try {
    const response = await ssm.getParameters(params).promise();
    const parameters = response.Parameters.reduce((acc, param) => {
      acc[param.Name.split("/").pop()] = param.Value;
      return acc;
    }, {});
    cachedParameters = parameters;
    return parameters;
  } catch (error) {
    console.error("Error fetching parameters:", error);
    throw error;
  }
}

module.exports = {
  fetchParameters,
};
