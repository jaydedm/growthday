import { IGrantable, PolicyStatement } from 'aws-cdk-lib/aws-iam';

export const generateCertificateLambdaArn =
  'arn:aws:lambda:us-east-1:678616264401:function:generateCertificate';

export function grantGenerateCertificateLambdaInvoke(grantable: IGrantable) {
  grantable.grantPrincipal.addToPrincipalPolicy(
    new PolicyStatement({
      actions: ['lambda:InvokeFunction'],
      resources: [generateCertificateLambdaArn]
    })
  );
}
