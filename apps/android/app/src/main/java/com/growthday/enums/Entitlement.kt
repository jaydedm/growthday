package com.growthday.enums

enum class Entitlement(val value: String) {
    STARTER("01_STARTER"),
    PRO("01_PRO"),
    MASTERY("01_MASTERY"),
    CHPC_CHARGE("03_CHPC_CHARGE"),
    CHPC_LEADERSHIP("03_CHPC_LEADERSHIP"),
    CHPC_DECLARATION("03_CHPC_DECLARATION"),
    CHPC_NEW("03_CHPC_NEW"),
    CHPC_ACTIVE("03_CHPC_ACTIVE"),
    ULTRA(value = "06_ULTRA"),
    TEAMS(value = "05_TEAMS"),
    AUDIO_COURSES(value = "01_AUDIO_COURSES"),
    VIDEO_COURSES(value = "01_VIDEO_COURSES"),
    PRODUCTIVITY_MASTERCLASS(value = "02_PRODUCTIVITY_MASTERCLASS"),
    SUCCESS_ACCELERATOR(value = "02_SUCCESS_ACCELERATOR"),
    FOCUS_DISCIPLINE_MASTERCLASS(value = "02_FOCUS_DISCIPLINE_MASTERCLASS"),
    MINDSET_RESILIENCE_MASTERCLASS(value = "02_MINDSET_RESILIENCE_MASTERCLASS"),
    SECRETS_OF_THE_TOP_2(value = "02_SECRETS_OF_THE_TOP_2"),
    HPS(value = "02_HIGH_PERFORMANCE_SYSTEM"),
    CONFIDENCE_MASTERCLASS(value = "02_CONFIDENCE_MASTERCLASS"),
    WEALTH_HABIT_MASTERCLASS(value = "02_WEALTH_HABIT_MASTERCLASS"),
    SELF_DISCIPLINE_MASTERY_COLLECTION(value = "02_SELF_DISCIPLINE_MASTERY_COLLECTION"),
    HIGH_PERFORMANCE_GPS(value = "02_HIGH_PERFORMANCE_GPS"),
    HIGH_PERFORMANCE_SYSTEM(value = "02_HIGH_PERFORMANCE_SYSTEM"),
    OVERCOME_STRESS_MASTERCLASS(value = "02_OVERCOME_STRESS_MASTERCLASS"),
    ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS(value = "02_ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS"),
    RELATIONSHIP_EVENT(value = "02_RELATIONSHIP_EVENT"),
    PERSUASION_MASTERCLASS(value = "02_PERSUASION_MASTERCLASS"),
    NY_SUCCESS_ACCELERATOR(value = "02_NY_SUCCESS_ACCELERATOR"),
    PERFORMANCE_EDGE(value = "02_PERFORMANCE_EDGE"),
    NONE("default");

    companion object {
        val baseSubscription: List<Entitlement>
            get() = listOf(STARTER, PRO, MASTERY)

        val anyChpc: List<Entitlement>
            get() = listOf(CHPC_CHARGE, CHPC_LEADERSHIP, CHPC_DECLARATION, CHPC_NEW, CHPC_ACTIVE)

        fun fromValue(value: String): Entitlement? {
            return Entitlement.entries.find { it.value == value }
        }

        fun oneTimeOffers(): List<Entitlement> {
            return listOf(
                NY_SUCCESS_ACCELERATOR,
                SELF_DISCIPLINE_MASTERY_COLLECTION,
                PERFORMANCE_EDGE,
            )
        }
    }

    fun displayName(): String {
        return when (this) {
            STARTER -> "Starter"
            PRO -> "Pro"
            MASTERY -> "Mastery"
            else -> ""
        }
    }
}
