#!/bin/bash
# ------------------------------------------
# Script that exports datasets from Redshift per month and upload the result to S3.
#
# This is a helper script that iterates over months in 2024 and uploads an export per month into S3.
# ------------------------------------------

# Set AWS_ACCOUNT_ID to `elrond-dev` if not provided via env variable (S3 bucket account)
if [ -z "$AWS_ACCOUNT_ID" ]; then
  AWS_ACCOUNT_ID=339712879782
fi

# Set AWS_DATA_ACCOUNT_ID to `data` if not provided via env variable
if [ -z "$AWS_DATA_ACCOUNT_ID" ]; then
  AWS_DATA_ACCOUNT_ID=339712879782
fi

# Redshift query file
if [ -z "$1" ]; then
  QUERY_FILE='entity-interaction-courses.sql'
else
  QUERY_FILE="$1"
fi

# Wait 5s
WAIT_SLEEP=5
# Wait 30 iterations
WAIT_COUNT=30

# Replace variables in a file with SQL queries
replace_variables_in_sql() {
  local dataset_month="$1"
  local query_file="$2"

  echo ""
  echo "⏩ Replacing AWS account IDs in $query_file"
  sed -i '' "s/{{AWS_ACCOUNT_ID}}/${AWS_ACCOUNT_ID}/g" "$query_file"
  sed -i '' "s/{{AWS_DATA_ACCOUNT_ID}}/${AWS_DATA_ACCOUNT_ID}/g" "$query_file"
  sed -i '' "s/{{DATASET_MONTH}}/${dataset_month}/g" "$query_file"
}

execute_redshift() {
  local query_file="$1"

  echo ""
  echo "🚀Running Redshift query $query_file"
  query_result=$(
    aws redshift-data execute-statement \
     --cluster-identifier growthday-data-prod-cluster \
     --database production \
     --db-user redshift-user \
     --sql "$(cat $query_file)"
  )

  echo ""
  echo "Query result:"
  echo $query_result | jq

  query_id=$(echo "$query_result" | jq -r '.Id')
  echo "Query ID: $query_id"

  echo ""
  echo "⏩ Waiting for export to finish"
  for i in $(seq 1 $WAIT_COUNT); do
    queryStatus=$(
      aws redshift-data describe-statement \
        --id $query_id | jq -r '.Status'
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
}

# Iterate over months
for month in {1..9}; do
  formatted_date="2024-0$month"

  echo ""
  echo "⏩ ⏩ ⏩ Exporting month $formatted_date"
  echo "==================="

  # Create a temporary file with a temp suffix
  mkdir -p temp/redshift-query
  temp_query_file="temp/redshift-query/$QUERY_FILE.temp"
  cp "data/redshift/$QUERY_FILE" "$temp_query_file"

  replace_variables_in_sql "$formatted_date" "$temp_query_file"

  execute_redshift "$temp_query_file"

done
