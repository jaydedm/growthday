import { a } from '@aws-amplify/backend';
import { generateCourseCertificateHandler } from '../../functions/mutations/generate-course-certificate/resource';

export const courseCertificateSchema = {
  CourseCertificate: a
    .model({
      entityId: a.string().required(),
      owner: a.string().required(),
      userProfileId: a.id().required(),
      image: a.ref('CdnImage').required(),
      userProfile: a.belongsTo('UserProfile', 'userProfileId'),
      createdAt: a.datetime()
    })
    .disableOperations(['subscriptions', 'delete'])
    .identifier(['owner', 'entityId'])
    .secondaryIndexes((index) => [index('owner')])
    .authorization((allow) => [
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read'])
    ]),
  generateCourseCertificate: a
    .mutation()
    .arguments({
      entityId: a.string().required(),
      fullName: a.string().required()
    })
    .handler(a.handler.function(generateCourseCertificateHandler))
    .returns(a.ref('CourseCertificate'))
    .authorization((allow) => [allow.authenticated()])
};
