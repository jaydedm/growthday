
# Download events from Strapi
# Includes published records only (to include draft add `publicationState=preview`)
curl -g https://strapi-v4.prod.gday-stack.com/api/courses?sort=id&pagination[pageSize]=500 \
 -H "Accept: application/json" \
 -H "Accept-Encoding: gzip" \
 -H "Content-Type: application/json" \
 --compressed > courses.json

# Transform events to CSV
cat courses.json | jq -r '
   ["id","item_id","entity_type","entity_title","is_published","created_at","updated_at"],
   (.data[] | [
   .id,
   .titleUid,
   "COURSE",
   .title,
   .isPublished,
   .createdAt,
   .updatedAt
  ]) | @csv' > courses.csv

# Upload to Redshift
#copy strapi_events
#from 's3://personalize-datasets-339712879782-us-east-1/strapi/courses.csv'
#iam_role 'arn:aws:iam::339712879782:role/AmazonRedshift-CommandsAccessRole'
#csv
#quote '"'
#delimiter ','
#timeformat 'auto'
#ignoreheader 1;
