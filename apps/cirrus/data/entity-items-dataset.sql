-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Items dataset CSV export
-- header:
-- ITEM_ID,GENRES,TITLE,CREATION_TIMESTAMP
-------

CREATE OR REPLACE VIEW view_entity_items AS
(
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  true as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_courses
UNION ALL
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  true as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_course_lessons
UNION ALL
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  true as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_events);

UNLOAD ('SELECT * FROM view_entity_items')
  TO 's3://cirrus-personalize-dataset-exports/entity-items/items-'
  IAM_ROLE 'arn:aws:iam::339712879782:role/AmazonRedshift-CommandsAccessRole'
  ADDQUOTES
  ALLOWOVERWRITE
  DELIMITER ','
  EXTENSION 'csv'
  HEADER
  PARALLEL ON;
