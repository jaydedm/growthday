package com.growthday.navigation

const val ROOT_URI = "growthday://app"
const val ROOT_WEB_URL = "https://app.growthday.com"

interface DeepLink {
    val value: String
}

object DeepLinks {
    enum class Authenticated : DeepLink {
        DAILY_FIRE {
            override val value: String = "/daily-fire"
        },
        MORNING_MINDSET {
            override val value: String = "/morning-mindset"
        },
        DASHBOARD_CHECKLIST {
            override val value: String = "/checklist"
        },
        FEATURED_VIDEO {
            override val value: String = "/featured-video"
        },
        EVENING_REFLECTION {
            override val value: String = "/evening-reflection"
        },
        PROFILE {
            override val value: String = "/you/profile"
        },
        CHECKLIST {
            override val value: String = "/you/checklist"
        },
        NOTES {
            override val value: String = "/you/notes"
        },
        EVENT {
            override val value: String = "/event/{id}"
        },
        LIFE_SCORE_ASSESSMENT {
            override val value: String = "/you/life-scores/assessments/{frequency}"
        };
    }

    enum class Unauthenticated : DeepLink {
        SIGN_IN {
            override val value: String = "/sign-in"
        };
    }
}
