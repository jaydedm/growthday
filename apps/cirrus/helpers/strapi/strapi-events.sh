
# Download events from Strapi
# Includes published records only (to include draft add `publicationState=preview`)
curl -g https://strapi-v4.prod.gday-stack.com/api/events?sort=id&pagination[pageSize]=500 \
 -H "Accept: application/json" \
 -H "Accept-Encoding: gzip" \
 -H "Content-Type: application/json" \
 --compressed > events.json

# Transform events to CSV
cat events.json | jq -r '
   ["id","item_id","entity_type","entity_title","entity_topic","created_at","updated_at"],
   (.data[] | [
   .id,
   .nameUid,
   "REPLAY",
   .name,
   .topic,
   .createdAt,
   .updatedAt
  ]) | @csv' > events.csv

# Upload to Redshift
#copy strapi_events
#from 's3://personalize-datasets-339712879782-us-east-1/strapi/events.csv'
#iam_role 'arn:aws:iam::339712879782:role/AmazonRedshift-CommandsAccessRole'
#csv
#quote '"'
#delimiter ','
#timeformat 'auto'
#ignoreheader 1;
