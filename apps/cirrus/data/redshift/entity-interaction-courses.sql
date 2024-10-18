-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Redshift: Items interactions dataset CSV export
-- header:
-- USER_ID,ITEM_ID,ENTITY_TYPE,CHANNEL,PLAN_LEVEL,EVENT_SOURCE,TIMESTAMP
-------

drop view if exists strapi_tables cascade;
drop view if exists view_course_content_start_all cascade;
drop view if exists view_course_content_start_replay cascade;
drop view if exists view_course_content_start_course cascade;
drop view if exists view_course_content_start_course_lesson cascade;
drop view if exists view_interaction_events_all cascade;
drop view if exists view_interaction_events_with_counts cascade;
drop view if exists view_interaction_events cascade;

-------
-- Union of Strapi tables: courses, course-lessons, events
-------

create or replace view strapi_tables as
(
select
  id,
  item_id,
  entity_type,
  entity_title,
  null as course_id,
  null as course_name
from production.public.strapi_courses
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  course_id,
  course_title as course_name
from production.public.strapi_course_lessons
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  null as course_id,
  null as course_name
from production.public.strapi_events);

-------
-- Union of all tables with 'course content start' events
-------

create or replace view view_course_content_start_all as
(
select
  user_id,
  channel,
  course_name,
  sub_course_name,
  context_traits_plan_level AS plan_level,
  lower(source_type) AS event_source,
  received_at,
  extract(epoch from "timestamp") as "timestamp"
-- new 'course content start' events after august 2024
from production.influencer_pro_webhook.course_content_start
union all
select
  user_id,
  channel,
  course_name,
  sub_course_name,
  context_traits_plan_level AS plan_level,
  lower(source_type) AS event_source,
  received_at,
  extract(epoch from "timestamp") as "timestamp"
-- legacy WEB 'course content start' events before august 2024
from production.rudderstack_web.course_content_start
union all
select
  user_id,
  channel,
  course_name,
  sub_course_name,
  context_traits_plan_level AS plan_level,
  lower(source_type) AS event_source,
  received_at,
  extract(epoch from "timestamp") as "timestamp"
-- legacy MOBILE 'course content start' events before august 2024
from production.growth_day_mobile_prod.course_content_start);

-------
-- Course content start for REPLAYS, where:
-- source_type is 'live events'
-------

create or replace view view_course_content_start_replay as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  "timestamp"
from view_course_content_start_all as event
     join strapi_tables strapi on event.course_name = strapi.entity_title
where user_id is not null
  and event_source = 'live events'
  and strapi.entity_type = 'REPLAY'
  and substring(received_at, 1, 7) = '{{DATASET_MONTH}}');

-------
-- Course content start for COURSE, where:
-- course_name includes 'welcome' or 'introduction' which indicates first lesson
-------

create or replace view view_course_content_start_course as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  "timestamp"
from view_course_content_start_all as event
     left join strapi_tables strapi on event.course_name = strapi.entity_title
where user_id is not null
  and event_source = 'courses'
  -- For recommendations, we want to prioritize courses instead of first / introductory lessons
  and (sub_course_name ilike '%welcome%' or sub_course_name ilike '%introduction%')
  and strapi.entity_type = 'COURSE'
  and substring(received_at, 1, 7) = '{{DATASET_MONTH}}'
  );

-------
-- Course content start for COURSE_LESSON, where:
-- course_name does NOT include 'welcome' or 'introduction'
-------

create or replace view view_course_content_start_course_lesson as
(
select distinct
  user_id,
  strapi.item_id,
  strapi.entity_type,
  channel,
  plan_level,
  event_source,
  "timestamp"
from view_course_content_start_all as event
     join strapi_tables strapi on event.sub_course_name = strapi.entity_title
where user_id is not null
  and event_source = 'courses'
  -- For recommendations, we want to prioritize course lessons that are not first / introductory lessons
  and (sub_course_name not ilike '%welcome%' and sub_course_name not ilike '%introduction%')
  and strapi.entity_type = 'COURSE_LESSON'
  -- Multiple lessons from different courses share the same name, therefore we need to link them to parent course
  and strapi.course_name = event.course_name
  and substring(received_at, 1, 7) = '{{DATASET_MONTH}}'
  );

-------
-- Union of all interaction events
-------

create or replace view view_interaction_events_all AS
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

create or replace view view_interaction_events_with_counts as
(
select *,
       count(*) over (partition by user_id) AS events_count,
       row_number() over (partition by user_id order by "timestamp" desc) as row_num
from view_interaction_events_all);

-------
-- Include users with at least 2 interaction events
-- The recommended numbers for interaction dataset are:
--  - 50 000 item interactions from at least
--  - 1000 unique users with two or more item interactions each
-- https://docs.aws.amazon.com/personalize/latest/dg/interactions-datasets.html
-------

create or replace view view_interaction_events as
(
select distinct
  user_id,
  item_id,
  entity_type,
  lower(channel),
  plan_level,
  event_source,
  "timestamp",
  'watch' as event_type
from view_interaction_events_with_counts
where events_count > 2
  and row_num <= 100
  and item_id is not null
order by user_id, "timestamp");

unload ('select * from view_interaction_events')
  to 's3://personalize-datasets-{{AWS_ACCOUNT_ID}}-us-east-1/entity-interactions/interactions-courses-{{DATASET_MONTH}}-'
  iam_role 'arn:aws:iam::{{AWS_DATA_ACCOUNT_ID}}:role/AmazonRedshift-CommandsAccessRole'
  addquotes
  allowoverwrite
  delimiter ','
  extension 'csv'
  header
  parallel off;
