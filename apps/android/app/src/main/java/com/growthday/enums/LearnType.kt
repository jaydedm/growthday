package com.growthday.enums

enum class LearnType(val type: String, val navArg: String) {
    COURSE("course", "courses"),
    REPLAY("replay", "replays"),
    MASTERCLASS("masterclass", "masterclasses"),
    ULTRA("ultra", "ultra"),
    CHPC("chpc", "ultra");

    companion object {
        fun fromNavArg(navArg: String): LearnType? {
            return entries.find { it.navArg == navArg }
        }
    }
}
