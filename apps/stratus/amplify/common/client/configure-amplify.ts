import { Amplify } from 'aws-amplify';

import outputs from '../../generated/amplify_outputs.json';

/**
 * Configures the Amplify with output generated from `nimbus`.
 * This should configure GraphQL client with public api access.
 */
export function configureAmplify() {
  Amplify.configure(outputs, { ssr: true });
}
