/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "web",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
    };
  },
  async run() {
    let domainName = '';
    let numProvisionedLambdas = 0;
    let deployedEnv = '';
    switch ($app.stage) {
      case "prod":
        numProvisionedLambdas = 5;
        deployedEnv = "prod";
      default:
        numProvisionedLambdas = 2;
        deployedEnv = "non-prod";
    }
    const taggedProvider = new aws.Provider('DefaultTaggedProvider', {
      defaultTags: {
        tags: {
          "billing": "GrowthDay 3.0",
          "managedBy": "OpenNext",
          "project": $app.name,
          "repo": "https://github.com/GrowthDay/client/tree/main/apps/web",
          "env": $app.stage,
          "deployedEnv": deployedEnv
        }
      }
    });
    new sst.aws.Nextjs("GrowthDay",
        {
          domain: process.env.APP_URL?.replace("https://", ""),
          transform: {
            cdn: {
              transform: {
                distribution: {
                  httpVersion: 'http2and3'
                }
              }
            },
            server: {
              concurrency: {
                provisioned: numProvisionedLambdas,
                reserved: 20
              },
              versioning: true,
            }
          }
        }, {provider: taggedProvider});
  },
});
