#!/bin/bash
# ------------------------------------------
# Script to export datasets from Redshift and upload the result to S3.
#
# Input query must be provided as an input parameter, e.g.
# ./helpers/datasets/redshift-export-to-s3.sh data/entity-items-dataset.sql
# ------------------------------------------

# Set AWS_ACCOUNT_ID to `elrond-dev` if not provided via env variable
if [ -z "$AWS_ACCOUNT_ID" ]; then
  AWS_ACCOUNT_ID=851725370094
fi

# Set AWS_DATA_ACCOUNT_ID to `data` if not provided via env variable
if [ -z "$AWS_DATA_ACCOUNT_ID" ]; then
  AWS_DATA_ACCOUNT_ID=339712879782
fi

# Set DATASET_MONTHS to 1 month if not provided via env variable
if [ -z "$DATASET_MONTHS" ]; then
  DATASET_MONTHS=1
fi

# Redshift query file
if [ -z "$1" ]; then
  QUERY_FILE='data/redshift/user-dataset.sql'
else
  QUERY_FILE="$1"
fi

# Wait 5s
WAIT_SLEEP=5
# Wait 30 iterations
WAIT_COUNT=30

echo ""
echo "⏩ Replacing AWS account IDs in $QUERY_FILE"
sed -i '' "s/{{AWS_ACCOUNT_ID}}/${AWS_ACCOUNT_ID}/g" "$QUERY_FILE"
sed -i '' "s/{{AWS_DATA_ACCOUNT_ID}}/${AWS_DATA_ACCOUNT_ID}/g" "$QUERY_FILE"
sed -i '' "s/:DATASET_MONTHS/${DATASET_MONTHS}/g" "$QUERY_FILE"

echo ""
echo "🚀Running Redshift query $QUERY_FILE"
queryResult=$(
  aws redshift-data execute-statement \
   --cluster-identifier growthday-data-prod-cluster \
   --database production \
   --db-user redshift-user \
   --sql "$(cat $QUERY_FILE)"
)

echo ""
echo "Query result:"
echo $queryResult | jq

queryId=$(echo "$queryResult" | jq -r '.Id')
echo "Query ID: $queryId"

echo ""
echo "⏩ Waiting for export to finish"
for i in $(seq 1 $WAIT_COUNT); do
  queryStatus=$(
    aws redshift-data describe-statement \
      --id $queryId | jq -r '.Status'
  )

  if [ $queryStatus == "FINISHED" ]; then
    echo ""
    echo "✅ Data export FINISHED"
    break
  elif [ $queryStatus == "FAILED" ]; then
    echo ""
    echo "❗Data export FAILED"
    break
  else
    echo "Data export still running $i: $queryStatus"
    if [ $i -eq $WAIT_COUNT ]; then
      echo ""
      echo "❗Data export run out"
      exit 1
    fi
    sleep $WAIT_SLEEP
  fi
done
