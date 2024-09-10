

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
    FROM "production"."growth_day_mobile_prod"."daily_habit_complete"
)

, latest_entries AS (
    SELECT 
        user_id, 
        MAX(received_at) AS latest_created_at
    FROM daily_habits
    WHERE user_id IS NOT NULL
    GROUP BY user_id
)

SELECT dh.*
FROM daily_habits dh
JOIN latest_entries le
ON dh.user_id = le.user_id AND dh.received_at = le.latest_created_at;