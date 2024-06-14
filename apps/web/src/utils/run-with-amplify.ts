import 'server-only';
import outputs from '@/__generated__/amplify_outputs.json';

import { createServerRunner } from '@aws-amplify/adapter-nextjs';

export const { runWithAmplifyServerContext } = createServerRunner({
  config: outputs,
});
