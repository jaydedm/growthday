-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Items dataset CSV export
-- header:
-- ITEM_ID,GENRES,TITLE,PUBLISHED,CREATION_TIMESTAMP

-- Note: This dataset contains entities from 2.0. For 3.0 we need to export Entities from Dynamo table.
-------

CREATE OR REPLACE VIEW view_entity_items AS
(
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  'False' as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_courses
UNION ALL
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  'False' as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_course_lessons
UNION ALL
SELECT
  item_id,
  entity_type as genres,
  entity_title as title,
  'False' as published,
  EXTRACT(EPOCH FROM created_at) AS creation_timestamp
FROM production.public.strapi_events);

UNLOAD ('SELECT * FROM view_entity_items')
  TO 's3://personalize-datasets-{{AWS_ACCOUNT_ID}}-us-east-1/entity-items/items-'
  IAM_ROLE 'arn:aws:iam::{{AWS_DATA_ACCOUNT_ID}}:role/AmazonRedshift-CommandsAccessRole'
  ADDQUOTES
  ALLOWOVERWRITE
  DELIMITER ','
  EXTENSION 'csv'
  HEADER
  PARALLEL ON;
