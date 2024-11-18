package com.growthday.enums

enum class Entitlement(val value: String) {
    STARTER("01_STARTER"),
    PRO("01_PRO"),
    MASTERY("01_MASTERY"),
    NONE("default");

    companion object {
        val baseSubscription: List<Entitlement>
            get() = listOf(STARTER, PRO, MASTERY)
    }
}
