# Cirrus

**Cirrus** is a backend application designed to serve as a recommendation engine for the nimbus application. It leverages the [AWS Personalize][aws-personalise] managed service to provide personalized recommendations, eliminating the need to build and maintain custom machine learning models.

Additional services owned under the **Cirrus** stack are created using [AWS CDK][aws-cdk]

## Initial Datasets

**Cirrus** requires the datasets to be prepared in advance of resource creation, because interaction
events are a pre-requisite for data group. The process, in general, is to prepare data in `Snowflake`
unload bucket. When **cirrus** stack is created, the dataset files are copied to Amplify storage bucket.

There are 3 datasets that have to be created before the **cirrus** stack is deployed:

- entity interaction events from _Snowflake_ unload bucket
- user life scores from _Snowflake_ unload bucket
- items from **nimbus** `Entity` table

#### Strapi content

To export interaction datasets from _Snowflake_, we need to link entity IDs from interaction events to the corresponding `Entity` slug IDs (`Entity` id in `nimbus`).
Therefore, entities from _Strapi_ must first be loaded into Snowflake.

1. Run export _Strapi_ scripts located in `helpers/strapi/`. The scripts will download the content from Strapi and convert JSON to CSV that could be imported in _Snowflake_.
2. Manually import exported CSVs into _Snowflake_ into `RUDDERSTACK_EVENTS.PUBLIC` database.

There are 3 export scripts: `strapi-courses.sh`, `strapi-events.sh`, `strapi-lessons.sh`.

Note: _Snowflake_ import is additive. Either delete the content of existing tables or upload diff only.

#### Interaction events

To export the interaction events:

1. Go to _Snowflake_ and set `RUDDERSTACK_EVENTS.PUBLIC` database
2. Run the scripts `data/snowflake/entity-interaction-courses.sql` to export the courses interaction events
3. Run the scripts `data/snowflake/entity-interaction-search.sql` to export the search interaction events

The scripts contain params that must be configured manually per env:

- AWS account ID
- Snowflake storage integration (either `AWS_ELROND_DEV_ACCOUNT` or `AWS_ELROND_PROD_ACCOUNT`)
- month in exported file name

> Note: To ensure the files remain under 10MB in size, we typically perform the export on a monthly basis.
> While it is possible to export the entire dataset as a single file, the file hierarchy created by Snowflake's
> partitioned export is not compatible with AWS Personalize. As a result, the partitioning is currently done manually.

#### User dataset

To export user life scores:

1. Go to _Snowflake_ and set `RUDDERSTACK_EVENTS.PUBLIC` database
2. Run the scripts `data/snowflake/user-dataset.sql` to export life scores

The scripts contain params that must be configured manually per env:

- AWS account ID
- Snowflake storage integration (either `AWS_ELROND_DEV_ACCOUNT` or `AWS_ELROND_PROD_ACCOUNT`)

#### Entity items

The Entities are retrieved automatically when **cirrus** is being created by `InitialDatasetsHandler` lambda.
No manual export is required.

> Note: A helper scripts `/helpers/dynamo/items-to-s3.sh` runs the same export as items initialization lambda.
> The script might be helpful when checking the entities loaded in `nimbus`.

## Recommenders

Currently, creating a recommender is a manual process. AWS CloudFormation does not offer a dedicated resource
for recommenders, so the only way to create one is by making API calls. This operation is asynchronous,
and training a model can take a significant amount of time (20 to 30 mins). Making the recommender a custom
resource could significantly slow down the development feedback loop, so it remains a manual step after
the **Cirrus** stack is created.

To create a recommender run lambda `recommender-creator` with the payload

```json
{
  "recommenderType": "TOP_PICKS"
}
```

where `recommenderType` is one of: `BECAUSE_YOU_WATCHED_X`, `MORE_LIKE_X`, `MOST_POPULAR`, `TRENDING_NOW`, `TOP_PICKS`.

Currently, we use just these 3 recommenders:

- `MOST_POPULAR`
- `TOP_PICKS`
- `TRENDING_NOW`

## Local Development

First run npm install to get all the dependencies:

```bash
npm i
```

### Add Environment Variables

Create the file `/client/apps/cirrus/.env` and add

```properties
AWS_PROFILE=elrond-dev/gd-elrond
AWS_REGION=us-east-1
```

### Setup your environment

Your sandbox will be fully functional without migrating data from strapi by setting up your environment file.

### Deploy Sandbox

Then, utilize _Amplify_ to create the sandbox environments where necessary:

> Note: When running your sandbox, all changes will be hot-reloaded by default to push to AWS. Be cautious with how frequently you save, as your environment can end up pushing many changes to AWS queued up.
> If you do not want to hot-reload, and deploy once, add `--once` argument to the command.

```bash
# assume role
assume elrond-dev/gd-elrond
# login
aws sso login --profile elrond-dev/gd-elrond
# deploy once
npx ampx sandbox --profile elrond-dev/gd-elrond --once
```

[//]: # 'Links'

[aws-personalise]: https://docs.aws.amazon.com/personalize/latest/dg/how-it-works.html

[aws-cdk]: https://docs.aws.amazon.com/cdk/latest/guide/home.html
