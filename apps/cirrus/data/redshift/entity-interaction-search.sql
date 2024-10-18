-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Redshift: Items interactions dataset CSV export
-- header:
-- USER_ID,ITEM_ID,ENTITY_TYPE,CHANNEL,PLAN_LEVEL,EVENT_SOURCE,TIMESTAMP
-------

drop view if exists view_strapi_tables cascade;
drop view if exists view_clicks cascade;
drop view if exists view_web_clicks_legacy cascade;
drop view if exists view_mobile_clicks_legacy cascade;
drop view if exists view_interaction_events_with_counts cascade;
drop view if exists view_interaction_events_without_count cascade;
drop view if exists view_interaction_events cascade;

-------
-- Union of Strapi tables: courses, course-lessons, events
-------

create view view_strapi_tables as
(
select
  id,
  item_id,
  entity_type,
  entity_title,
  'course' as item_type
from production.public.strapi_courses
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  'course-lesson' as item_type
from production.public.strapi_course_lessons
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  'events' as item_type
from production.public.strapi_events);

-------
-- New search click events used as `watch` for training, both WEB and MOBILE
-- (events from August 2024)
-------

create or replace view view_clicks as
(
select
  a.user_id,
  case
    when context_page_path like '%/event/%' then
      substring(context_page_path, charindex('/event/', context_page_path) + len('/event/'))
    when context_collection = 'course' then
      substring(context_page_path, charindex('/course/', context_page_path) + len('/course/'))
    when context_collection = 'course-lesson' then
      reverse(substring(reverse(context_page_path), 1, charindex('/', reverse(context_page_path)) - 1))
    end as item_id,
  case context_collection
    when 'event' then 'REPLAY'
    when 'course-lesson' then 'COURSE_LESSON'
    when 'course' then 'COURSE'
    end as entity_type,
  a.channel,
  a.context_traits_plan_level as plan_level,
  lower(a.parent_id) as event_source,
  extract(epoch from a."timestamp") as "timestamp",
  a.received_at,
  'watch' as event_type
from production.influencer_pro_webhook.click a
where parent_id in ('Search Results')
  and user_id is not null
  and context_collection in ('event', 'course-lesson', 'course')
  and context_page_path is not null);

-------
-- WEB search click events used as `watch` for training
-- (events until July 2024)
-------

create view view_web_clicks_legacy as
(
select
  a.user_id,
  case
    when context_page_path like '%/event/%' then
      substring(context_page_path, charindex('/event/', context_page_path) + LEN('/event/'))
    when context_collection = 'course' then
      substring(context_page_path, charindex('/course/', context_page_path) + LEN('/course/'))
    when context_collection = 'course-lesson' then
      reverse(substring(reverse(context_page_path), 1, charindex('/', reverse(context_page_path)) - 1))
    end as item_id,
  case context_collection
    when 'event' then 'REPLAY'
    when 'course-lesson' then 'COURSE_LESSON'
    when 'course' then 'COURSE'
    end as entity_type,
  a.channel,
  a.context_traits_plan_level as plan_level,
  lower(a.parent_id) as event_source,
  extract(epoch from a."timestamp") as "timestamp",
  a.received_at,
  'watch' as event_type
from production.rudderstack_web.click a
where parent_id in ('Search Results')
  and user_id is not null
  and context_collection in ('event', 'course-lesson', 'course'));

-------
-- MOBILE search click events used as `watch` for training
-- (events until July 2024)
-------

create or replace view view_mobile_clicks_legacy as
(
select
  a.user_id,
  b.item_id,
  b.entity_type,
  a.channel,
  a.context_traits_plan_level as plan_level,
  a.parent_id as event_source,
  extract(epoch from a."timestamp") as "timestamp",
  a.received_at,
  'watch' as event_type
from production.growth_day_mobile_prod.click a
     left join view_strapi_tables b ON concat(a.element_id, a.context_collection) = concat(b.id, b.item_type)
where a.parent_id IN ('Search Results')
  and a.user_id is not null
  and a.context_collection in ('events', 'course-lesson', 'courses')
  and concat(b.id, b.item_type) is not null);

-------
-- Union of all interaction events
-------

create view view_interaction_events_without_count as
(
select *
from view_clicks
union all
select *
from view_web_clicks_legacy
union all
select *
from view_mobile_clicks_legacy);

-------
-- Interaction events enriched by count of events per user
-------

create or replace view view_interaction_events_with_counts as
(
select *,
       count(*) over (partition by user_id) as events_count,
       row_number() over (partition by user_id order by "timestamp" desc) as row_num
from view_interaction_events_without_count
where substring(received_at, 1, 7) = '{{DATASET_MONTH}}');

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
  channel,
  plan_level,
  event_source,
  "timestamp",
  event_type
from view_interaction_events_with_counts
where events_count > 2
  and row_num <= 100
  and item_id is not null
order by user_id, received_at);

unload ('select * from view_interaction_events')
  to 's3://personalize-datasets-{{AWS_ACCOUNT_ID}}-us-east-1/entity-interactions/interactions-search-{{DATASET_MONTH}}-'
  iam_role 'arn:aws:iam::{{AWS_DATA_ACCOUNT_ID}}:role/AmazonRedshift-CommandsAccessRole'
  addquotes
  allowoverwrite
  delimiter ','
  extension 'csv'
  header
  parallel off;
