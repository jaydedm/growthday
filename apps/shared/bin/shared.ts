#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SharedResourcesStack } from '../lib/shared-stack';

const billingTag = 'GrowthDay 3.0';
const repoUrl = 'https://github.com/GrowthDay/client';

const app = new cdk.App();

const sharedResourcesStack = new SharedResourcesStack(app, 'SharedStack', {
  stackName: 'shared-infrastructure',
  // this is needed for the PR pipeline
  // without it "cdk synth" doesn't populate
  // the role arn correctly for the diff job
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  },
});
// tag every resource in the stack automatically
cdk.Tags.of(sharedResourcesStack).add('Billing', billingTag);
cdk.Tags.of(sharedResourcesStack).add('stack', sharedResourcesStack.stackName)
cdk.Tags.of(sharedResourcesStack).add('repo', repoUrl);
app.synth();
