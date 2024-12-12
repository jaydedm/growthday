# Nimbus

- ### [Overview](#overview-1)
- ### [Getting Started](#getting-started-1)
- ### [Setup Your Environment](#setup-your-environment-1)
- ### [Deploy Sandbox](#deploy-sandbox-1)
- ### [DataSync Development Mode](#datasync-development-mode-1)
- ### [Amplify Data Modeling - Known Limitations](#amplify-data-modeling---known-limitations-1)
- ### Learn More
  - [AWS Amplify](#aws-amplify)
  - [AWS AppSync](#aws-appsync)
  - [AWS Cognito](#aws-cognito)
  - [AWS CDK](#aws-cdk)
  - [AWS Lambda](#aws-lambda)
  - [AWS OpenSearch](#amazon-opensearch-service)
  - [AWS DynamoDb](#dynamodb)
  - [AWS GraphQL](#graphql)

## Overview

Nimbus is a backend application for GrowthDay. The primary integration point for the client with the backend is an [AppSync API](https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html), which utilizes [GraphQL](https://graphql.org/) authored using [AWS Amplify](https://docs.amplify.aws/) for the vast majority of the APIs that are directly mapped to the [DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html) tables associated with the data models. In addition to AppSync, Nimbus exposes our [Cognito User Pools](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html) which are used throughout the application for authentication of the users.

Additional services owned under the Nimbus stack are created using [AWS CDK](https://docs.aws.amazon.com/cdk/latest/guide/home.html):

- **Data Sync** - A [Lambda service](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) used to sync data from Strapi in legacy GrowthDay 2.0 with the DynamoDB tables, using the GraphQL mutation APIs so all clients in 3.0 may receive updates via subscriptions in GraphQL.
- **OpenSearch** - A series of [OpenSearch indexes](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) are created to enable search on numerous tables to power the GrowthDay API service.

## Getting Started

First run npm install to get all of the dependencies:

```bash
npm i
```

### Add Environment Variables

```
touch .env
```

Or you can just manually create the file at /client/apps/nimbus/.env.
Inside the `.env` file add the following:

```
AWS_PROFILE=elrond-dev/gd-elrond
AWS_REGION=us-east-1
```

## Setup your environment

Your sandbox will be fully functional without migrating data from strapi by setting up your environment file.

#### Setup necessary secrets

Grab secrets from the [confluence doc](https://growthday.atlassian.net/wiki/spaces/G3/pages/1886650379/Social+login+providers+client+id+secrets).

You can either set them up one by one by using the command below:

```bash
npx ampx sandbox secret set GOOGLE_CLIENT_ID --profile elrond-dev/gd-elrond
```

Or you can set the secrets in one go using the steps below:

1. **Prepare Secrets**:

   ```bash
   cp env.secrets.sample .env.secrets
   ```

   Or you can just manually create the file at /client/apps/nimbus/.env.secrets
   Inside the `.env.secrets` file add secrets from the [confluence doc](https://growthday.atlassian.net/wiki/spaces/G3/pages/1886650379/Social+login+providers+client+id+secrets).:

   ```
   # Facebook

   FACEBOOK_CLIENT_ID="xxxxxxx"
   FACEBOOK_CLIENT_SECRET="xxxxxxx"

   # Google
   GOOGLE_CLIENT_ID="xxxxxxx"
   GOOGLE_CLIENT_SECRET="xxxxxxx"

   # Apple
   SIWA_CLIENT_ID="xxxxxxxx"
   SIWA_KEY_ID="xxxxxxxx"
   SIWA_TEAM_ID="xxxxxxxx"
   SIWA_PRIVATE_KEY="xxxxxxxx"
   ```

2. **Assume Role**:

   ```
   assume elrond-dev/gd-elrond
   ```

3. **Run the script to setup secrets**:

   ```bash
   npm run sandbox-secrets
   ```

You should be good to go now 🚀

#### Setup strapi typings

You can grab the latest strapi collection typings using the script below. These are used in strapi sync handler lambdas

**Run the script to download latest strapi typings**:

```bash
npm run fetch-strapi-typings
```

You should be good to go now 🚀

## Deploy Sandbox

Then, utilize Amplify to create the sandbox environments.

Unfortunately, we have reached the AWS limit on the size of resources being updated within a nested stack.
As a result, it is currently not possible to create a sandbox from scratch using the `main` HEAD.
To create a sandbox, the process must be split into two steps:

1. Create an Amplify app from a commit that does not exceed the limit (branch: `fresh-sandbox-redeploy`).
2. Deploy changes incrementally starting from that commit.

```shell
# checkout the branch that should deploy correctly
git checkout fresh-sandbox-redeploy

# mare sure APP_SCHEMA in `amplify/auth/resource.ts` is `growthday` and not `growthday-elrond`

# create a sandbox (identifier is optional) 
npx ampx sandbox --identifier {id} --once

# apply the latest changes and deploy
git checkout main
npx ampx sandbox --identifier {id} --once
```

### Tips

When running your sandbox, all changes will be hot-reloaded by default to push to AWS. Be cautious with how frequently you save, as your environment can end up pushing many changes to AWS queued up.
If you do not want to hot-reload, and deploy once, add '--once' argument to the command.

Eg:

```bash
npx ampx sandbox --profile elrond-dev/gd-elrond --once
```

## DataSync Development mode

Datasync is setup so that strapi sends a webhook to activate the sync process in production.

You can simulate a webhook through postman. There are a collection of postman scripts in nimbus folder at `/apps/nimbus/DataSync.postman_collection.json`

1. Setup a new environment in Postman for your sandbox

   In postman create a new environment, and name it accordingly.

2. Add 2 variables `API_URL` and `API_KEY`.

   The API_URL should match your API Gateway's Invoke URL that can be found in the AWS console

   You need the API key and address associated with your sandbox. To get the API_KEY navigate to the [APIGateway Console](https://us-east-1.console.aws.amazon.com/apigateway/main/api-keys?api=unselected&region=us-east-1) in API Keys find the key for your sandbox or the environment you want to access. Sandboxes should all include your user name.

3. Deploy your sandbox

4. At this point you should go to the Lambda service on AWS and check that a few settings are present. The previous step should have generated two lambda functions.

1. You should have a lambda similar to `amplify-nimbus-nealme-san-datasyncsqslambda4BC41E7-Ld1QLjichd52` but with your own sandbox.
2. You should also have a lambda similar to `nealmeSnsPublisherHandlerStrapiSync`

5. Trigger the data sync by hitting the API Gateway endpoint.

   ```bash
   curl -X POST -H "x-api-key: API-GATEWAY-KEY" -d '{ "model": "event" }' https://API-GATEWAY-ENDPOINT-URL/prod/sync
   ```

_Make sure to replace `API-GATEWAY-KEY` with your key and `API-GATEWAY-ENDPOINT-URL` with your url_

or via the Postman Collection defined here: `/apps/nimbus/DataSync.postman_collection.json`

## Amplify Data Modeling - Known Limitations

### Using the Primary Identifier in a `belongsTo` Relationship.

When the mobile clients generate models, if the primary identifier for `Model B` is used with `belongsTo()` to indicate that `Model A`, the mobile SDKs will not correctly generate the associations. The application will compile, but GraphQL queries will fail when trying to persist data to the backend.

Here's an example of what **NOT** to do:

```js
ModelA: a
  .model({
    id: a.id(),
    owner: a.string().required(),
    children: a.hasMany('ModelB', 'owner')
  }),
ModelB: a
  .model({
    owner: a.string().required(),
    parent: a.belongsTo('ModelA', 'owner'),
  })
  .identifier(['owner'])
```

## Learn More

To deepen your understanding of the tools and technologies used in Nimbus, explore the following resources:

### AWS Amplify

- [Amplify Documentation](https://docs.amplify.aws/): Comprehensive guide on using AWS Amplify, including setup, configuration, and advanced features.
- [Getting Started with Amplify](https://docs.amplify.aws/start/): Step-by-step tutorials to help you get started with Amplify.

### AWS AppSync

- [AppSync Documentation](https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html): Learn about building scalable GraphQL APIs with AWS AppSync.
- [AppSync GraphQL Guide](https://docs.aws.amazon.com/appsync/latest/devguide/building-a-graphql-api.html): Detailed guide on creating and managing GraphQL APIs.

### AWS Cognito

- [Cognito Documentation](https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html): Understand how to manage user authentication and access with Amazon Cognito.
- [Cognito User Pools](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html): Guide on setting up and using Cognito User Pools for user authentication.

### AWS CDK

- [CDK Documentation](https://docs.aws.amazon.com/cdk/latest/guide/home.html): Learn how to define cloud infrastructure using code with AWS CDK.
- [CDK Getting Started](https://docs.aws.amazon.com/cdk/latest/guide/getting_started.html): Quick start guide for creating your first AWS CDK application.

### AWS Lambda

- [Lambda Documentation](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html): Official documentation on creating and managing AWS Lambda functions.
- [Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html): Tips and best practices for optimizing your Lambda functions.

### Amazon OpenSearch Service

- [OpenSearch Documentation](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html): Detailed information on using Amazon OpenSearch Service for search and analytics.
- [OpenSearch Indexing](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/indexing-data.html): Guide on indexing data and managing OpenSearch indices.

### DynamoDB

- [DynamoDB Documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html): Learn about DynamoDB, a key-value and document database.
- [DynamoDB Best Practices](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html): Best practices for designing and managing DynamoDB tables.

### GraphQL

- [GraphQL Documentation](https://graphql.org/learn/): Official documentation and learning resources for GraphQL.
- [GraphQL Best Practices](https://graphql.org/learn/best-practices/): Recommended practices for building efficient and scalable GraphQL APIs.
