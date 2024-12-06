-- dialect=Snowflake
-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Snowflake: Items interactions dataset CSV export
-- header:
-- USER_ID,ITEM_ID,ENTITY_TYPE,CHANNEL,PLAN_LEVEL,EVENT_SOURCE,TIMESTAMP
-------

use
database rudder_events;

drop view if exists view_strapi_tables cascade;
drop view if exists view_web_search_clsearch_icks cascade;
drop view if exists view_mobile_search_clicks cascade;
drop view if exists view_interaction_search_with_counts cascade;
drop view if exists view_interaction_search_without_count cascade;
drop view if exists view_interaction_search cascade;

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
from strapi_courses
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  'course-lesson' as item_type
from strapi_course_lessons
union all
select
  id,
  item_id,
  entity_type,
  entity_title,
  'events' as item_type
from strapi_events);

-------
-- MOBILE search click events used as `watch` for training
-------

create
or replace view view_mobile_search_clicks as
(
select
  a.user_id,
  b.item_id,
  b.entity_type,
  a.channel,
  a.context_traits_plan_level as plan_level,
  lower(a.parent_id) as event_source,
  extract(epoch from a.original_timestamp) as timestamp,
  a.received_at,
  'watch' as event_type
from growth_day_mobile_prod.click a
     left join view_strapi_tables b on concat(a.element_id, a.context_collection) = concat(b.id, b.item_type)
where a.parent_id IN ('Search Results')
  and a.user_id is not null
  and a.context_collection in ('events', 'course-lesson', 'courses')
  and concat(b.id, b.item_type) is not null);

-------
-- WEB search click events used as `watch` for training
-------

create
or replace view view_web_search_clicks as
(
select
  user_id,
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
  channel,
  context_traits_plan_level as plan_level,
  lower(parent_id) as event_source,
  extract(epoch from original_timestamp) as timestamp,
  received_at,
  'watch' as event_type
from growth_day_web_production.click
where parent_id in ('Search Results')
  and user_id is not null
  and context_collection in ('event', 'course-lesson', 'course')
  and context_page_path is not null);

-------
-- Union of all interaction events
-------

create view view_interaction_search_without_count as
(
select *
from view_web_search_clicks
union all
select *
from view_mobile_search_clicks);

-------
-- Interaction events enriched by count of events per user
-------

create
or replace view view_interaction_search_with_counts as
(
select *,
       count(*) over (partition by user_id) as events_count,
       row_number() over (partition by user_id order by timestamp desc) as row_num
from view_interaction_search_without_count);

-------
-- Include users with at least 2 interaction events
-- The recommended numbers for interaction dataset are:
--  - 50 000 item interactions from at least
--  - 1000 unique users with two or more item interactions each
-- https://docs.aws.amazon.com/personalize/latest/dg/interactions-datasets.html
-------

create
or replace view view_interaction_search as
(
select distinct
  user_id,
  item_id,
  entity_type,
  channel,
  plan_level,
  event_source,
  timestamp,
  event_type
from view_interaction_search_with_counts
where events_count > 2
  and row_num <= 100
  and item_id is not null
  and substring(received_at, 1, 7) = '{{month}}'
order by user_id, timestamp);

-- Set the params:
-- - AWS account ID
-- - Snowflake storage integration
-- - month in exported file name
copy into 's3://snowflake-unload-{{accountId}}-us-east-1/entity-interactions/interactions-search-{{month}}.csv'
  from view_interaction_search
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
