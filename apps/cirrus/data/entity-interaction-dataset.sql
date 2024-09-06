-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Items interactions dataset CSV export
-- header:
-- USER_ID,ITEM_ID,ENTITY_TYPE,CHANNEL,PLAN_LEVEL,EVENT_SOURCE,TIMESTAMP
-------

-------
-- Union of Strapi tables: courses, course-lessons, events
-------

CREATE OR REPLACE VIEW view_interactions AS
WITH strapi_tables AS (
  SELECT
    id,
    item_id,
    entity_type,
    entity_title,
    'course' AS item_type
  FROM production.public.strapi_courses
  UNION ALL
  SELECT
    id,
    item_id,
    entity_type,
    entity_title,
    'course-lesson' AS item_type
  FROM production.public.strapi_course_lessons
  UNION ALL
  SELECT
    id,
    item_id,
    entity_type,
    entity_title,
    'events' AS item_type
  FROM production.public.strapi_events),
-------
-- New search click events used as `click` for training (events from August 2024)
-------

clicks AS (
    SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_collection = 'course' THEN
        SUBSTRING(context_page_path, CHARINDEX('/course/', context_page_path) + LEN('/course/'))
      WHEN context_collection = 'course-lesson' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    CASE context_collection
      WHEN 'event' THEN 'REPLAY'
      WHEN 'course-lesson' THEN 'COURSE_LESSON'
      WHEN 'course' THEN 'COURSE'
      END AS entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.parent_id AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'click' AS event_type
  FROM "production"."influencer_pro_webhook"."click" a
  WHERE parent_id IN ('Search Results')
    AND user_id IS NOT NULL
    AND context_collection IN ('event', 'course-lesson', 'course')
    AND context_page_path IS NOT NULL
),


-- New click events (events from August 2024)
clicks AS (
  SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_collection = 'course' THEN
        SUBSTRING(context_page_path, CHARINDEX('/course/', context_page_path) + LEN('/course/'))
      WHEN context_collection = 'course-lesson' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    CASE context_collection
      WHEN 'event' THEN 'REPLAY'
      WHEN 'course-lesson' THEN 'COURSE_LESSON'
      WHEN 'course' THEN 'COURSE'
      END AS entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.parent_id AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'click' AS event_type
  FROM "production"."influencer_pro_webhook"."click" a
  WHERE parent_id IN ('Search Results')
    AND user_id IS NOT NULL
    AND substring(received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND context_collection IN ('event', 'course-lesson', 'course')
    AND context_page_path IS NOT NULL
),  

-------
-- WEB search click events used as `click` for training (events until July 2024)
-------

     web_clicks AS (
  SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_collection = 'course' THEN
        SUBSTRING(context_page_path, CHARINDEX('/course/', context_page_path) + LEN('/course/'))
      WHEN context_collection = 'course-lesson' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    CASE context_collection
      WHEN 'event' THEN 'REPLAY'
      WHEN 'course-lesson' THEN 'COURSE_LESSON'
      WHEN 'course' THEN 'COURSE'
      END AS entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.parent_id AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'click' AS event_type
  FROM "production"."rudderstack_web"."click" a
  WHERE parent_id IN ('Search Results')
    AND substring(received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND user_id IS NOT NULL
    AND context_collection IN ('event', 'course-lesson', 'course')),

-------
-- MOBILE search click events used as `click` for training (events until July 2024)
-------

     mobile_clicks AS (
  SELECT
    a.user_id,
    b.item_id,
    b.entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.parent_id AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'click' AS event_type
  FROM "production"."growth_day_mobile_prod"."click" a
       LEFT JOIN strapi_tables b ON CONCAT(a.element_id, a.context_collection) = CONCAT(b.id, b.item_type)
  WHERE a.parent_id IN ('Search Results')
    AND a.user_id IS NOT NULL
    AND substring(a.received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND a.context_collection IN ('events', 'course-lesson', 'courses')
    AND CONCAT(b.id, b.item_type) IS NOT NULL),


-- New course content start as watch for training (events from August 2024)
course_content_start AS (
  SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_page_path LIKE '%/course/%' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    b.entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.event_text AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'watch' AS event_type
  FROM "production"."influencer_pro_webhook"."course_content_start" a
  LEFT JOIN strapi_tables b ON item_id = b.item_id
  WHERE user_id IS NOT NULL
    AND b.entity_type IN ('COURSE', 'COURSE_LESSON', 'REPLAY')
    AND substring(received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND context_page_path IS NOT NULL),


-------
-- New course content start as `watch` for training (events from August 2024)
-------

course_content_start AS (
  SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_page_path LIKE '%/course/%' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    b.entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.event_text AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'watch' AS event_type
  FROM "production"."influencer_pro_webhook"."course_content_start" a
       LEFT JOIN strapi_tables b ON item_id = b.item_id
  WHERE user_id IS NOT NULL
    AND b.entity_type IN ('COURSE', 'COURSE_LESSON', 'REPLAY')
    AND context_page_path IS NOT NULL
    ),

-------
-- WEB course content start as `watch` for training (events until July 2024)
-------

     web_course_content_start AS (
  SELECT
    a.user_id,
    CASE
      WHEN context_page_path LIKE '%/event/%' THEN
        SUBSTRING(context_page_path, CHARINDEX('/event/', context_page_path) + LEN('/event/'))
      WHEN context_page_path LIKE '%/course/%' THEN
        REVERSE(SUBSTRING(REVERSE(context_page_path), 1, CHARINDEX('/', REVERSE(context_page_path)) - 1))
      END AS item_id,
    b.entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.event_text AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'watch' AS event_type
  FROM "production"."rudderstack_web"."course_content_start" a
       LEFT JOIN strapi_tables b ON item_id = b.item_id
  WHERE user_id IS NOT NULL
    AND substring(a.received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND b.entity_type IN ('COURSE', 'COURSE_LESSON', 'REPLAY')),

-------
-- MOBILE course content start as `watch` for training (events until July 2024)
-------

     mobile_course_content_start AS (
  SELECT
    a.user_id,
    b.item_id,
    b.entity_type,
    a.channel,
    a.context_traits_plan_level AS plan_level,
    a.event_text AS event_source,
    EXTRACT(EPOCH FROM a."timestamp") AS "timestamp",
    'watch' AS event_type
  FROM "production"."growth_day_mobile_prod"."course_content_start" a
       LEFT JOIN strapi_tables b
                 ON
                   CASE
                     WHEN a.sub_course_name IS NOT NULL THEN a.sub_course_name = b.entity_title
                     ELSE a.course_name = b.entity_title
                     END
  WHERE a.user_id IS NOT NULL
    AND substring(a.received_at,1,10) > CAST(DATEADD(month, -6, CURRENT_DATE) AS VARCHAR)
    AND b.item_id IS NOT NULL),

-------
-- Union of all interaction events
-------

     interaction_events_without_count AS
       (
  
  SELECT *
  FROM clicks
  UNION ALL
  SELECT *
  FROM clicks
  UNION ALL
  SELECT *
  FROM web_clicks
  UNION ALL
  SELECT *
  FROM mobile_clicks
  UNION ALL
  SELECT *
  FROM course_content_start
  UNION ALL
  SELECT *
  FROM web_course_content_start
  UNION ALL
  SELECT *
  FROM mobile_course_content_start),

-------
-- Union of all interaction events
-------

     interaction_events as
       (
  SELECT *,
         COUNT(*) OVER (PARTITION BY user_id) AS events_count,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY "timestamp" DESC) AS row_num
  FROM interaction_events_without_count)

-------
-- Include users with at least 2 interaction events
-- The recommended numbers for interaction dataset are:
--  - 50 000 item interactions from at least
--  - 1000 unique users with two or more item interactions each
-- https://docs.aws.amazon.com/personalize/latest/dg/interactions-datasets.html
-------

SELECT *
FROM interaction_events
WHERE events_count > 2
  AND row_num <= 100
  AND item_id IS NOT NULL;

UNLOAD ('SELECT * FROM view_interactions')
  TO 's3://cirrus-personalize-dataset-exports/entity-interactions/'
  IAM_ROLE 'arn:aws:iam::339712879782:role/AmazonRedshift-CommandsAccessRole'
  ADDQUOTES
  ALLOWOVERWRITE
  DELIMITER ','
  EXTENSION 'csv'
  HEADER
  PARALLEL ON;
