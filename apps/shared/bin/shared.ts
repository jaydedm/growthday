#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SharedResourcesStack } from '../lib/shared-stack';

const app = new cdk.App();
new SharedResourcesStack(app, 'SharedStack', {
  stackName: 'shared-infrastructure'
});
