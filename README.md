# GrowthDay 3.0

## CLI Dependencies

### pnpm

```
npm i -g pnpm
```

### AWS CLI

```
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /
```

Delete the AWSCLIV2.pkg file when installation is completed.

### Granted

```
brew tap common-fate/granted
brew install granted
```

After installation, assume the elrond role established by your admin:

```
granted sso populate --sso-region us-east-1 https://growthday.awsapps.com/start
assume elrond-dev/gd-elrond
```

## Clone

```
git clone https://github.com/GrowthDay/client.git
cd client
```

## Install Web

### Navigate to Web Root Directory
```
cd apps/web
```

### Add Environment Variables
From inside the web root directory:
```
touch .env
```
Or you can just manually create the file at /client/apps/web/.env.
Inside the `.env` file add the following:
```
APP_URL="http://localhost:3000"
AWS_PROFILE=elrond-dev/gd-elrond
AWS_REGION=us-east-1
```

### Assume Role
```
assume elrond-dev/gd-elrond
```

### Install Node Dependencies

```
npm i
```

## Start Web App (Development)

```
npm run dev
```

## Additional Mobile setup

### iOS:

Before starting the app, you'll need to add the generated ios/amplifyconfiguration.json file to your project via Xcode.

Next, generate models (Like amplifyconfiguration.json, these will also need to be manually added to your project via Xcode after they're generated):

```
npx amplify generate graphql-client-code --format=modelgen --model-target=swift --out=apps/ios
```

### Android

Generate models:

```
npx amplify generate graphql-client-code --format=modelgen --model-target=java --out=apps/android/app/src/main/java
```

## Environment Variables and Secrets

### Managing Secrets

To configure secrets within your sandbox environment, follow these steps:

1. Visit the [AWS Systems Manager Parameter Store](https://us-east-1.console.aws.amazon.com/systems-manager/parameters/?region=us-east-1&tab=Table) to view available parameters.
2. Search for the deployed stack id whose secrets you want to copy
   3Execute the below setup script for each secret.

For example, to set up a secret key `/amplify/shared/xxxxxx/foo` with the value `bar`, use the following command:

```bash
pnpm nx sandbox backend secret set foo --profile elrond-dev/gd-elrond
```

When prompted, enter `foo`

_Repeat this process for each secret listed for the amplify stack_

### Managing Environment Variable

To configure env variables within your sandbox environment, just create and use them from `.env.local` file.

Eg:

In `.env.local` file

```
FOO=bar
```

In code

```typescript
const foo = process.env["FOO"];
```

### For `apps/backend` stack

#### Secrets used

```
keycloak-url
keycloak-realm
keycloak-client-id
keycloak-client-secret
keycloak-admin-client-id
keycloak-admin-client-secret
```

#### Env variables used

```
STRAPI_SYNC_LAMBDA_ROLE // keep it same as `apps/data-sync` stack
```

### For `apps/data-sync` stack

#### Secrets used

```
appsync-app-id // from `apps/backend` stack
appsync-endpoint // from `apps/backend` stack
```


#### Env variables used

```
STRAPI_SYNC_LAMBDA_ROLE // keep it same as `apps/backend` stack
```
