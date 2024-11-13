# Stratus

**Stratus** service includes multiple AWS Lambda functions that manage purchases, payments, and integrations
with external platforms and partners, such as: [Braze][braze], [BODi][bodi], [Kajabi][kajabi], [RevenueCat][revenue-cat].

## Getting Started

First run npm install to get all the dependencies:

```bash
npm i
```

### Add Environment Variables

Create the file `/client/apps/stratus/.env` and add

```properties
AWS_PROFILE=elrond-dev/gd-elrond
AWS_REGION=us-east-1
```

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

## Architecture

### RevenueCat to Braze sync lambda

The lambda processes *RevenueCat* webhook events and syncs the status to *Braze*.

The flow:

1. *RevenueCat* triggers the webhook to *RudderStack*
2. *RudderStack* forwards an event to AWS *Event Bridge*
3. *Event Bridge* forwards an event to `mainRevenueCatToBrazeQueue` SQS
4. Lambda `revenueCatBrazeHandler` processes the events from SQS and syncs them to Braze

[//]: # 'Links'

[aws-cdk]: https://docs.aws.amazon.com/cdk/latest/guide/home.html

[braze]: https://www.braze.com/

[bodi]: https://www.bodi.com/

[kajabi]: https://kajabi.com/

[revenue-cat]: https://www.revenuecat.com/
