# GrowthDay Data Sync Setup

This README will describe how to sync your own environment with GrowthDay Strapi Prod data. You can read more about Data Sync architecture and payload structure [here](https://growthday.atlassian.net/wiki/spaces/GD/pages/1768980515/Strapi+to+Appsync+Migration+Sync#API-Usage-Guide).

1. From `apps/data-sync` run `npm i`

2. You will need to create a `.env` or `.env.local` with the following environment variables

```bash
  AMPLIFY_APP_ID=                                 # Amplify APP Id to pull Env for dev environment. DO NOT USE THIS if you wanna use your own sandbox account
  AMPLIFY_SANDBOX_STACK_ID=                       # Amplify Sandbox Id to pull from your sandbox env.  USE THIS if you wanna use your own sandbox account
  # Can be found in data-sync Hosting -> Environment variables section
  # https://us-east-1.console.aws.amazon.com/amplify/apps/dmkj47v0mr3nu/variables
  STRAPI_URL="";
  STRAPI_API_KEY="";
```

2. Run `assume` -> `elrond-dev/gd-elrond `

3. From `apps/data-sync`, run `npx amplify sandbox`

```
Expect some errors in this section, thats normal. If successful you should eventually see some output similar to

 ✅  amplify-datasync-elvishernandez-sandbox-0cf55b5df3

✨  Deployment time: 92.26s

Outputs:
amplify-datasync-elvishernandez-sandbox-0cf55b5df3.deploymentType = sandbox
amplify-datasync-elvishernandez-sandbox-0cf55b5df3.region = us-east-1
Stack ARN:
arn:aws:cloudformation:us-east-1:851725370094:stack/amplify-datasync-elvishernandez-sandbox-0cf55b5df3/7d566330-fb6b-11ee-9a09-12efdecd9413
```

4. At this point you should go to the Lambda service on AWS and check that a few settings are present. The previous step should have generated two lambda functions.

   1. You should have a lambda similar to `amplify-strapi-data-sync-elvishernandez-sandbox-sync-lambda` but with your own sandbox. Check that the following environment variables in the configuration section are filled in

   ```
   AWS_NODEJS_CONNECTION_REUSE_ENABLED=
   SNS_TOPIC_ARN=
   STRAPI_API_KEY=
   STRAPI_URL=
   ```

   2. You should also have a lambda similar to `amplify-strapi-data-sync-elvishernandez-sandbox-sqs-lambda`

   ```
    APPSYNC_APP_ID=
    APPSYNC_ENDPOINT=
    STRAPI_API_KEY=
    STRAPI_URL=
   ```

_Make sure to fill in any values that are not already filled in._

5. Check that `sqs-lambda` from above has an `Allow: appsync:GraphQL` permission

![](./assets/sqs-lamda-permission.png)

_If that permission is not present then..._

    1. Click on your role name (can be see in above image)
    2. Click on StrapiDataSyncStrapiDataSyncSqsLambdaRoleDefaultPolicy2264EB92 permission policy
    3. Edit your policy to look like the following

    {
    "Version": "2012-10-17",
    "Statement": [
        {
            "Action": "appsync:GraphQL",
            "Resource": "arn:aws:appsync:us-east-1:851725370094:apis/3xfs7upfgreadfgnewgkvwykfi/*",
            "Effect": "Allow"
        },
        {
            "Action": [
                "sqs:ReceiveMessage",
                "sqs:ChangeMessageVisibility",
                "sqs:GetQueueUrl",
                "sqs:DeleteMessage",
                "sqs:GetQueueAttributes"
            ],
            "Resource": "arn:aws:sqs:us-east-1:851725370094:amplify-strapi-data-sync-john-sandbox-queue",
            "Effect": "Allow"
        }
    ]

}

_You should only have to add the first statement manually, second should already be present._

6. Now go to API Gateway service on AWS and click on the API that was generated for your sandbox.

7. Go to API Settings and copy your endpoint URL

8. Go to API Keys and copy the key for your API

9. Run

```bash
curl -X POST -H "x-api-key: API-GATEWAY-KEY" -d '{ "model": "event" }' https://API-GATEWAY-ENDPOINT-URL/prod/sync

```

_Make sure to replace API-GATEWAY-KEY with your key and API-GATEWAY-ENDPOINT-URL with your url_

10. You can check that your data is actually syncing by going to DynamoDB service and scanning the media table for your environment

![](./assets/dynamo-scan.png)
