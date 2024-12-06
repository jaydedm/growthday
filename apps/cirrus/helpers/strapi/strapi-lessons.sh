
# Download events from Strapi
# max pageSize is 500, must be executed multiple times with pagination[page]=x
curl -g -G https://strapi-v4.prod.gday-stack.com/api/course-lessons\
 --data-urlencode 'sort=id' \
 --data-urlencode 'populate=course' \
 --data-urlencode 'pagination[pageSize]=500' \
 --data-urlencode 'pagination[page]=1' \
 --data-urlencode 'fields[0]=id' \
 --data-urlencode 'fields[1]=titleUid' \
 --data-urlencode 'fields[2]=title' \
 --data-urlencode 'fields[3]=createdAt' \
 --data-urlencode 'fields[4]=updatedAt' \
 -H "Accept: application/json" \
 -H "Accept-Encoding: gzip" \
 -H "Authorization: Bearer {{token}}" \
 -H "Content-Type: application/json" \
 --compressed > course-lessons-1.json

# Transform events to CSV
cat course-lessons-1.json | jq -r '
   ["id","item_id","entity_type","entity_title","course_id","course_name","created_at","updated_at"],
   (.data[] | [
   .id,
   .titleUid,
   "COURSE_LESSON",
   .title,
   .course.id,
   .course.title,
   .createdAt,
   .updatedAt
  ]) | @csv' > course-lessons.csv

cat course-lessons-2.json | jq -r '
   (.data[] | [
   .id,
   .titleUid,
   "COURSE_LESSON",
   .title,
   .course.id,
   .course.title,
   .createdAt,
   .updatedAt
  ]) | @csv' >> course-lessons.csv

cat course-lessons-3.json | jq -r '
   (.data[] | [
   .id,
   .titleUid,
   "COURSE_LESSON",
   .title,
   .course.id,
   .course.title,
   .createdAt,
   .updatedAt
  ]) | @csv' >> course-lessons.csv

# Upload to Redshift
#copy strapi_course_lessons
#from 's3://personalize-datasets-339712879782-us-east-1/strapi/course-lessons.csv'
#iam_role 'arn:aws:iam::339712879782:role/AmazonRedshift-CommandsAccessRole'
#csv
#quote '"'
#delimiter ','
#timeformat 'auto'
#ignoreheader 1;
