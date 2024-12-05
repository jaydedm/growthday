import { defineFunction } from '@aws-amplify/backend';

export const generateCourseCertificateHandler = defineFunction({
  name: 'generate-course-certificate',
  environment: {
    LOG_LEVEL: 'DEBUG',
  },
  memoryMB: 1024,
  runtime: 20
});
