-- noinspection SqlResolve
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Redshift: User life score dataset CSV export
-- header:
-- USER_ID,AVERAGE_SCORE,CLARITY_SCORE,COURAGE_SCORE,ENERGY_SCORE,INFLUENCE_SCORE,MOOD_SCORE
-- MOVEMENT_SCORE,NECESSITY_SCORE,NUTRITION_SCORE,PRODUCTIVITY_SCORE,SLEEP_SCORE,
-------

create or replace view view_user_life_scores as
(
with daily_habits as (
  select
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
  from production.rudderstack_web.daily_habit_complete

  union all

  select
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
  from production.influencer_pro_webhook.daily_habit_complete

  union all

  select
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
  from production.growth_day_mobile_prod.daily_habit_complete)

   , latest_entries AS (
  select
    user_id,
    MAX(received_at) AS latest_created_at
  from daily_habits
  where user_id is not null
  group by user_id)

select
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
from daily_habits dh
     join latest_entries le
          on dh.user_id = le.user_id and dh.received_at = le.latest_created_at)
order by dh.user_id;

unload ('select * from view_user_life_scores')
  to 's3://personalize-datasets-{{AWS_ACCOUNT_ID}}-us-east-1/user-life-scores/life-scores-'
  iam_role 'arn:aws:iam::{{AWS_DATA_ACCOUNT_ID}}:role/AmazonRedshift-CommandsAccessRole'
  addquotes
  allowoverwrite
  delimiter ','
  extension 'csv'
  header
  parallel off;
