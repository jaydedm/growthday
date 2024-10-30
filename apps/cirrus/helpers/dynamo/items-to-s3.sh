#!/bin/bash
# ------------------------------------------
# Script to export item dataset from Entity table in Dynamo.
# ------------------------------------------

# Set ACCOUNT_ID to `elrond-dev` if not provided via env variable
if [ -z "$AWS_ACCOUNT_ID" ]; then
  AWS_ACCOUNT_ID=851725370094
fi

AWS_REGION=us-east-1

# Bucket with initial load datasets
BUCKET_PERSONALIZE="personalize-datasets-$AWS_ACCOUNT_ID-$AWS_REGION"

temp_dir=temp
file_dynamo_export=$temp_dir/dynamo-entity-export.json
file_csv=$temp_dir/items.csv

check_if_exported_from_dynamo() {
  line_count=$(wc -l < "$file_dynamo_export")

  echo "Number of lines $line_count"

  if [ "$line_count" -eq 0 ]; then
    echo "❌ No data exported from Nimbus Entity table"
    # Returns 0 to keep the pipeline build pass
    exit 0
  fi
}

count_by_entity_type() {
  local entity_type="$1"
  local count=$(jq \
    --arg entity_type "$entity_type" \
    '[.Items[] | select(.entityType.S == $entity_type)] | length' "$file_dynamo_export")

  echo "Exported $1: $count"
}

echo ""
echo "⏩ Retrieving Entity table name from SSM"

entityTableName=$(
  aws ssm get-parameter \
    --name "/amplify/nimbus/main-branch/dynamo-table/Entity" \
    --query "Parameter.Value" \
    | jq -r 'split("/")[-1]'
)

echo "Entity table: $entityTableName"

echo ""
echo "⏩ Cleaning legacy exports"

mkdir -p $temp_dir
[ -f $file_dynamo_export ] && rm $file_dynamo_export
[ -f $file_csv ] && rm $file_csv

# Add header to export file
echo "item_id","genres","title","tags","published","creation_timestamp" > $file_csv

echo ""
echo "⏩ Exporting entities from Nimbus Entity table"
echo ""

aws dynamodb scan \
  --table-name $entityTableName \
  --filter-expression 'entityType IN (:course,:lesson,:growRec,:replay) AND publishAt <> :publishAt' \
  --expression-attribute-values '{
      ":course":{"S":"COURSE"},
      ":lesson":{"S":"COURSE_LESSON"},
      ":growRec":{"S":"GROWTH_REC"},
      ":replay":{"S":"REPLAY"},
      ":publishAt":{"S":""}
    }' \
  --projection-expression "id, entityType, title, tags, createdAt" >> $file_dynamo_export

check_if_exported_from_dynamo

count_by_entity_type "COURSE"
count_by_entity_type "COURSE_LESSON"
count_by_entity_type "GROWTH_REC"
count_by_entity_type "REPLAY"

echo ""
echo "Exported all: $(jq -r '.Count' $file_dynamo_export)"
echo "Scanned count:  $(jq -r '.ScannedCount' $file_dynamo_export)"

  jq -r '.Items[] | [
    .id.S,
    .entityType.S,
    .title.S,
    (reduce (.tags.L // [])[] as $t ("";
      if ((. + $t.S) | length) < 999
      then . + (if length > 0 then "|" else "" end) + $t.S
      else .
      end)),
    "True",
    (.createdAt.S | sub("\\.[0-9]+Z$"; "Z") | fromdate )
  ] | @csv' $file_dynamo_export >> $file_csv

echo ""
echo "⏩ Uploading ITEMS dataset to S3"

aws s3 cp $file_csv "s3://$BUCKET_PERSONALIZE/entity-items/"

rm $file_dynamo_export
rm $file_csv

echo "✅ Done"
