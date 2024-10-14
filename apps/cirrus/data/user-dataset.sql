-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- User life score dataset CSV export
-- header:
-- USER_ID,AVERAGE_SCORE,CLARITY_SCORE,COURAGE_SCORE,ENERGY_SCORE,INFLUENCE_SCORE,MOOD_SCORE
-- MOVEMENT_SCORE,NECESSITY_SCORE,NUTRITION_SCORE,PRODUCTIVITY_SCORE,SLEEP_SCORE,
-------

CREATE OR REPLACE VIEW view_user_life_scores AS
(
WITH daily_habits AS (
  SELECT
    user_id,
    score,
    clarity,
    courage,
    energy,
    influence,
    mood,
    movement,
    necessity,
    nutrition,
    productivity,
    sleep,
    received_at
  FROM "production"."rudderstack_web"."daily_habit_complete"

  UNION ALL

  SELECT
    user_id,
    score,
    clarity,
    courage,
    energy,
    influence,
    mood,
    movement,
    necessity,
    nutrition,
    productivity,
    sleep,
    received_at
  FROM "production"."influencer_pro_webhook"."daily_habit_complete"

  UNION ALL

  SELECT
    user_id,
    score,
    clarity,
    courage,
    energy,
    influence,
    mood,
    movement,
    necessity,
    nutrition,
    productivity,
    sleep,
    received_at
  FROM "production"."growth_day_mobile_prod"."daily_habit_complete")

   , latest_entries AS (
  SELECT
    user_id,
    MAX(received_at) AS latest_created_at
  FROM daily_habits
  WHERE user_id IS NOT NULL
  GROUP BY user_id)

SELECT
  dh.user_id as user_id,
  dh.score as average_score,
  dh.clarity as clarity_score,
  dh.courage as courage_score,
  dh.energy as energy_score,
  dh.influence as influence_score,
  dh.mood as mood_score,
  dh.movement as movement_score,
  dh.necessity as necessity_score,
  dh.nutrition as nutrition_score,
  dh.productivity as productivity_score,
  dh.sleep as sleep_score
FROM daily_habits dh
     JOIN latest_entries le
          ON dh.user_id = le.user_id AND dh.received_at = le.latest_created_at)
ORDER BY dh.user_id;

UNLOAD ('SELECT * FROM view_user_life_scores')
  TO 's3://personalize-datasets-{{AWS_ACCOUNT_ID}}-us-east-1/user-life-scores/life-scores-'
  IAM_ROLE 'arn:aws:iam::{{AWS_DATA_ACCOUNT_ID}}:role/AmazonRedshift-CommandsAccessRole'
  ADDQUOTES
  ALLOWOVERWRITE
  DELIMITER ','
  EXTENSION 'csv'
  HEADER
  PARALLEL OFF;
