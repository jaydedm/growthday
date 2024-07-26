# Cirrus

**Cirrus** is a backend application designed to serve as a recommendation engine for the nimbus application. It leverages the [AWS Personalize][aws-personalise] managed service to provide personalized recommendations, eliminating the need to build and maintain custom machine learning models.

Additional services owned under the **Cirrus** stack are created using [AWS CDK][aws-cdk]

- **Datasource Lambdas** - A [Lambda service](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) a set of lambdas needed to prepare datasets for initial model training.

## Getting Started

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

Then, utilize *Amplify* to create the sandbox environments where necessary:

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

[//]: # (Links)

[aws-personalise]: https://docs.aws.amazon.com/personalize/latest/dg/how-it-works.html

[aws-cdk]: https://docs.aws.amazon.com/cdk/latest/guide/home.html
