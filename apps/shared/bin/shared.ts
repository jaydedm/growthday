#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SharedResourcesStack } from '../lib/shared-stack';

const app = new cdk.App();

new SharedResourcesStack(app, 'SharedStack', {
  stackName: 'shared-infrastructure',
  // this is needed for the PR pipeline
  // without it "cdk synth" doesn't populate
  // the role arn correctly for the diff job
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  }
});
