#!/bin/bash
set -e
IFS='|'

REACTCONFIG="{\
\"SourceDir\":\"src\",\
\"DistributionDir\":\"build\",\
\"BuildCommand\":\"npm run-script build\",\
\"StartCommand\":\"npm run-script start\"\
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
\"appId\":\"d185bfk6dggfpq\",\
\"envName\":\"dev\",\
\"defaultEditor\":\"none\"\
}"
FRONTEND="{\
\"frontend\":\"javascript\",\
\"framework\":\"react\",\
\"config\":$REACTCONFIG\
}"
PROVIDERS="{\
\"awscloudformation\":$AWSCLOUDFORMATIONCONFIG\
}"

echo "$AMPLIFY"
echo "$PROVIDERS"
amplify pull \
--amplify $AMPLIFY \
--providers $PROVIDERS \
--frontend $FRONTEND \
--debug \
--yes
# trigger build
