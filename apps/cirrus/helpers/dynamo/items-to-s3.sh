#!/bin/bash
# ------------------------------------------
# Script to export item dataset from Entity table in Dynamo.
# ------------------------------------------

# Set ACCOUNT_ID to `elrond-dev` if not provided via env variable
if [ -z "$AWS_ACCOUNT_ID" ]; then
  AWS_ACCOUNT_ID=851725370094
fi

AWS_REGION=us-east-1

echo ""
echo "⏩ Retrieving Entity table name from SSM"

entityTableName=$(
  aws ssm get-parameter \
    --name "/amplify/nimbus/main-branch/dynamo-table/Entity" \
    --query "Parameter.Value" \
    | jq -r 'split("/")[-1]'
)

echo "Entity table: $entityTableName"

# Add header to export file
echo "item_id","genres","title","tags","published","creation_timestamp" > temp/items.csv

echo ""
echo "🚀 Exporting entities from Dynamo"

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
  --projection-expression "id, entityType, title, tags, createdAt" \
  --no-paginate \
  | jq -r '.Items[] | [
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
    ] | @csv' >> temp/items.csv

echo ""
echo "⏩ Uploading ITEMS dataset to S3"

aws s3 cp temp/items.csv s3://personalize-datasets-$AWS_ACCOUNT_ID-$AWS_REGION/entity-items/

echo "✅ Done"
