import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../backend';
import { STRATUS_GREETING } from '../../constants';

export const stratusExample = defineFunction({
  name: 'stratus-example',
  entry: './handler.ts'
});

export const configureStratusExample = (backend: Backend) => {
  backend.stratusExample.addEnvironment('GREETING', STRATUS_GREETING);
};
