package com.growthday.enums

enum class SubscriptionProduct(val id: String) {
    AUDIOBOOKS_UPGRADE_RECURRING("com.growthday.app.audiobooksupgrade.recurring"),
    GD_COURSES_RECURRING("com.growthday.app.gdcourses.recurring"),
    ALL_ACCESS_ANNUAL("com.growthday.app.allaccess.annual"),
    ALL_ACCESS_ANNUAL_NO_TRIAL("com.growthday.app.allaccess.annual.notrial"),
    PRO_NEW_ANNUAL("com.growthday.app.pro.new.annual"),
    PRO_NEW_ANNUAL_NO_TRIAL("com.growthday.app.pro.new.annual.notrial"),
    PRO_NEW_MONTHLY("com.growthday.app.pro.new.monthly"),
    MASTERY_ANNUAL("com.growthday.app.mastery.annual"),
    MASTERY_ANNUAL_NO_TRIAL("com.growthday.app.mastery.annual.notrial"),
    MASTERY_MONTHLY("com.growthday.app.mastery.monthly"),
    MASTERY_MONTHLY_TRIAL("com.growthday.app.mastery.monthly.trial"),
    PRO_ANNUAL("com.growthday.app.pro.annual"),
    PRO_ANNUAL_NO_TRIAL("com.growthday.app.pro.annual.notrial"),
    PRO_MONTHLY("com.growthday.app.pro.monthly"),
    PRO_MONTHLY_NO_TRIAL("com.growthday.app.pro.monthly.notrial"),
    STANDARD_ANNUAL("com.growthday.app.standard.annual"),
    STANDARD_ANNUAL_NO_TRIAL("com.growthday.app.standard.annual.notrial"),
    STARTER_ANNUAL("com.growthday.app.starter.annual"),
    STARTER_ANNUAL_NO_TRIAL("com.growthday.app.starter.annual.notrial"),
    STARTER_NEW_ANNUAL("com.growthday.app.starter.new.annual"),
    MASTERY_ANNUAL_AUTORENEWING("google.mastery:annual-autorenewing"),
    MASTERY_MONTHLY_AUTORENEWING("google.mastery:monthly-autorenewing"),
    AUDIOBOOKS_UPGRADE("com.growthday.app.audiobooksupgrade"),
    SELF_MASTERY("com.growthday.app.selfmastery"),
    GD_COURSES("com.growthday.app.gdcourses"),
    PRODUCTIVITY_CHALLENGE("com.growthday.app.productivity_challenge"),
    CONFIDENCE_MASTERCLASS("com.growthday.app.confidence_masterclass"),
    HIGH_PERFORMANCE_SYSTEM("com.growthday.app.highperformancesystem"),
    GG_ADDON_YEARLY("com.growthday.app.gg.addon.yearly"),
    INFLUENCER_BUSINESS_RECURRING("com.growthday.app.Influencerbusiness.recurring"),
    CONFIDENCE_MASTERCLASS_1("com.growthday.app.confidence_masterclass1"),
    STANDARD_MONTHLY("com.growthday.app.standard.monthly"),
    INFLUENCER_BUSINESS("com.growthday.app.Influencerbusiness");

    companion object {
        fun byId(id: String): SubscriptionProduct? {
            return entries.firstOrNull { it.id == id }
        }
    }

    val displayName: String
        get() = when (this) {
            AUDIOBOOKS_UPGRADE_RECURRING -> "Audiobooks Upgrade"
            GD_COURSES_RECURRING -> "GD Courses"
            ALL_ACCESS_ANNUAL -> "All Access Annual"
            ALL_ACCESS_ANNUAL_NO_TRIAL -> "All Access Annual"
            PRO_NEW_ANNUAL -> "Pro New Annual"
            PRO_NEW_ANNUAL_NO_TRIAL -> "Pro New Annual"
            PRO_NEW_MONTHLY -> "Pro New Monthly"
            MASTERY_ANNUAL -> "Mastery Annual"
            MASTERY_ANNUAL_NO_TRIAL -> "Mastery Annual"
            MASTERY_MONTHLY -> "Mastery Monthly"
            MASTERY_MONTHLY_TRIAL -> "Mastery Monthly"
            PRO_ANNUAL -> "Pro Annual"
            PRO_ANNUAL_NO_TRIAL -> "Pro Annual"
            PRO_MONTHLY -> "Pro Monthly"
            PRO_MONTHLY_NO_TRIAL -> "Pro Monthly"
            STANDARD_ANNUAL -> "Standard Annual"
            STANDARD_ANNUAL_NO_TRIAL -> "Standard Annual"
            STARTER_ANNUAL -> "Starter Annual"
            STARTER_ANNUAL_NO_TRIAL -> "Starter Annual"
            STARTER_NEW_ANNUAL -> "Starter New Annual"
            MASTERY_ANNUAL_AUTORENEWING -> "Mastery Annual"
            MASTERY_MONTHLY_AUTORENEWING -> "Mastery Monthly"
            AUDIOBOOKS_UPGRADE -> "Audiobooks Upgrade"
            SELF_MASTERY -> "Self Mastery"
            GD_COURSES -> "GD Courses"
            PRODUCTIVITY_CHALLENGE -> "Productivity Challenge"
            CONFIDENCE_MASTERCLASS -> "Confidence Masterclass"
            HIGH_PERFORMANCE_SYSTEM -> "High Performance System"
            GG_ADDON_YEARLY -> "GG Addon Yearly"
            INFLUENCER_BUSINESS_RECURRING -> "Influencer Business Recurring"
            CONFIDENCE_MASTERCLASS_1 -> "Confidence Masterclass 1"
            STANDARD_MONTHLY -> "Standard Monthly"
            INFLUENCER_BUSINESS -> "Influencer Business"
            else -> "No Subscription"
        }
}
