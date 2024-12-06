-- dialect=Snowflake
-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Snowflake: Items interactions dataset CSV export
-- (dataset contains events from September 2024)
-- header:
-- USER_ID,ITEM_ID,ENTITY_TYPE,CHANNEL,PLAN_LEVEL,EVENT_SOURCE,TIMESTAMP
-------

use
database rudder_events;

drop view if exists strapi_tables cascade;
drop view if exists view_course_content_start_all cascade;
drop view if exists view_course_content_start_replay cascade;
drop view if exists view_course_content_start_course cascade;
drop view if exists view_course_content_start_course_lesson cascade;
drop view if exists view_interaction_courses_all cascade;
drop view if exists view_interaction_courses_with_counts cascade;
drop view if exists view_interaction_courses cascade;

-------
-- Union of Strapi tables: courses, course-lessons, events
-------

create
or replace view strapi_tables as
(
select
  id,
  item_id,
  entity_type,
  entity_title,
  null as course_id,
  null as course_name
from strapi_courses
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  course_id,
  course_name
from strapi_course_lessons
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  null as course_id,
  null as course_name
from strapi_events);

-------
-- Union of all tables with 'course content start' events
-------

create
or replace view view_course_content_start_all as
(
select
  user_id,
  channel,
  course_name,
  sub_course_name,
  context_traits_plan_level AS plan_level,
  lower(source_type) AS event_source,
  received_at,
  extract(epoch from received_at) as timestamp
from growth_day_mobile_prod.course_content_start
union all
select
  user_id,
  channel,
  course_name,
  sub_course_name,
  context_traits_plan_level AS plan_level,
  lower(source_type) AS event_source,
  received_at,
  extract(epoch from received_at) as timestamp
from growth_day_web_production.course_content_start);

-------
-- Course content start for REPLAYS, where:
-- source_type is 'live events'
-------

create
or replace view view_course_content_start_replay as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  received_at,
  timestamp
from view_course_content_start_all as event
     join strapi_tables strapi on event.course_name = strapi.entity_title
where user_id is not null
  and event_source = 'live events'
  and strapi.entity_type = 'REPLAY');

-------
-- Course content start for COURSE, where:
-- course_name includes 'welcome' or 'introduction' which indicates first lesson
-------

create
or replace view view_course_content_start_course as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  received_at,
  timestamp
from view_course_content_start_all as event
     left join strapi_tables strapi on event.course_name = strapi.entity_title
where user_id is not null
  and event_source = 'courses'
  -- For recommendations, we want to prioritize courses instead of first / introductory lessons
  and (sub_course_name ilike '%welcome%' or sub_course_name ilike '%introduction%')
  and strapi.entity_type = 'COURSE');

-------
-- Course content start for COURSE_LESSON, where:
-- course_name does NOT include 'welcome' or 'introduction'
-------

create
or replace view view_course_content_start_course_lesson as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  received_at,
  timestamp
from view_course_content_start_all as event
     join strapi_tables strapi on event.sub_course_name = strapi.entity_title
where user_id is not null
  and event_source = 'courses'
  -- For recommendations, we want to prioritize course lessons that are not first / introductory lessons
  and (sub_course_name not ilike '%welcome%' and sub_course_name not ilike '%introduction%')
  and strapi.entity_type = 'COURSE_LESSON'
  -- Multiple lessons from different courses share the same name, therefore we need to link them to parent course
  and strapi.course_name = event.course_name);

-------
-- Union of all interaction events
-------

create
or replace view view_interaction_courses_all AS
(
select *
from view_course_content_start_replay
union all
select *
from view_course_content_start_course
union all
select *
from view_course_content_start_course_lesson);

-------
-- Interaction events enriched by count of events per user
-------

create
or replace view view_interaction_courses_with_counts as
(
select *,
       count(*) over (partition by user_id) AS events_count,
       row_number() over (partition by user_id order by timestamp desc) as row_num
from view_interaction_courses_all);

-------
-- Include users with at least 2 interaction events
-- The recommended numbers for interaction dataset are:
--  - 50 000 item interactions from at least
--  - 1000 unique users with two or more item interactions each
-- https://docs.aws.amazon.com/personalize/latest/dg/interactions-datasets.html
-------

create
or replace view view_interaction_courses as
(
select distinct
  user_id,
  item_id,
  entity_type,
  lower(channel) as channel,
  plan_level,
  event_source,
  timestamp,
  'watch' as event_type
from view_interaction_courses_with_counts
where events_count > 2
  and row_num <= 100
  and item_id is not null
  -- Specify month to export
  and substring(received_at, 1, 7) = '{{month}}'
order by user_id, timestamp);

-- Set the params:
-- - AWS account ID
-- - Snowflake storage integration
-- - month in exported file name
copy into 's3://snowflake-unload-{{accountId}}-us-east-1/entity-interactions/interactions-courses-{{month}}.csv'
  from view_interaction_courses
  storage_integration = AWS_ELROND_DEV_ACCOUNT
  file_format = (type = csv compression = none)
  header = true
  single = true;

-- data account
-- AWS_DATA_ACCOUNT
-- bucket: snowflake-unload-339712879782-us-east-1
--
-- elrond dev account
-- AWS_ELROND_DEV_ACCOUNT
-- bucket: snowflake-unload-851725370094-us-east-1
--
-- elrond prod account
-- AWS_ELROND_PROD_ACCOUNT
-- bucket: snowflake-unload-533267129983-us-east-1
