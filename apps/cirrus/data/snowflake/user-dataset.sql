-- dialect=Snowflake
-- noinspection SqlUnresolvedReference
-- noinspection SqlNoDataSourceInspectionForFile

-------
-- Snowflake: User life score dataset CSV export
-- header:
-- USER_ID,AVERAGE_SCORE,CLARITY_SCORE,COURAGE_SCORE,ENERGY_SCORE,INFLUENCE_SCORE,MOOD_SCORE, MOVEMENT_SCORE,
-- NECESSITY_SCORE,NUTRITION_SCORE,PRODUCTIVITY_SCORE,SLEEP_SCORE
-------

use database rudder_events;

drop view if exists view_user_life_scores cascade;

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
  from growth_day_mobile_prod.daily_habit_complete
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
  from growth_day_web_production.daily_habit_complete)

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
          on dh.user_id = le.user_id and dh.received_at = le.latest_created_at
order by dh.user_id);

copy into 's3://snowflake-unload-{{accountId}}-us-east-1/user-life-scores/life-scores.csv'
  from view_user_life_scores
  storage_integration = AWS_ELROND_DEV_ACCOUNT
  file_format = (type = csv compression = none)
  overwrite = true header = true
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


