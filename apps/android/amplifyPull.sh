#!/bin/bash
set -e
IFS='|'

ANDROIDCONFIG="{\
\"ResDir\":\"app/src/main/res\"\
}"
# configLevel needs to be set to general
# this will force the AWS auth to be done
# via the AWS SDK and not managed by amplify
AWSCLOUDFORMATIONCONFIG="{\
\"configLevel\":\"general\",\
\"useProfile\":false,\
\"profileName\":\"default\",\
\"region\":\"us-east-1\"\
}"
AMPLIFY="{\
\"projectName\":\"nimbus\",\
\"appId\":\"${AMPLIFY_APP_ID}\",\
\"envName\":\"${AMPLIFY_ENVIRONMENT}\",\
\"defaultEditor\":\"none\"\
}"
FRONTEND="{\
\"frontend\":\"android\"\
\"config\":$ANDROIDCONFIG\
}"
PROVIDERS="{\
\"awscloudformation\":$AWSCLOUDFORMATIONCONFIG\
}"

# || true is required because
# amplify pull complains about
# needing the codegen models
# but those don't compile
amplify pull \
--amplify $AMPLIFY \
--providers $PROVIDERS \
--frontend $FRONTEND \
--verbose \
--yes || true
# trigger build
