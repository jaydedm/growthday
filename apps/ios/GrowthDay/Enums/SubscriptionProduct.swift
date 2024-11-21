import SwiftUI

enum SubscriptionProduct: String {
    case audiobooksUpgradeRecurring = "com.growthday.app.audiobooksupgrade.recurring"
    case gdCoursesRecurring = "com.growthday.app.gdcourses.recurring"
    case allAccessAnnual = "com.growthday.app.allaccess.annual"
    case allAccessAnnualNoTrial = "com.growthday.app.allaccess.annual.notrial"
    case proNewAnnual = "com.growthday.app.pro.new.annual"
    case proNewAnnualNoTrial = "com.growthday.app.pro.new.annual.notrial"
    case proNewMonthly = "com.growthday.app.pro.new.monthly"
    case masteryAnnual = "com.growthday.app.mastery.annual"
    case masteryAnnualNoTrial = "com.growthday.app.mastery.annual.notrial"
    case masteryMonthly = "com.growthday.app.mastery.monthly"
    case masteryMonthlyTrial = "com.growthday.app.mastery.monthly.trial"
    case proAnnual = "com.growthday.app.pro.annual"
    case proAnnualNoTrial = "com.growthday.app.pro.annual.notrial"
    case proMonthly = "com.growthday.app.pro.monthly"
    case proMonthlyNoTrial = "com.growthday.app.pro.monthly.notrial"
    case standardAnnual = "com.growthday.app.standard.annual"
    case standardAnnualNoTrial = "com.growthday.app.standard.annual.notrial"
    case starterAnnual = "com.growthday.app.starter.annual"
    case starterAnnualNoTrial = "com.growthday.app.starter.annual.notrial"
    case starterNewAnnual = "com.growthday.app.starter.new.annual"
    case masteryAnnualAutorenewing = "google.mastery:annual-autorenewing"
    case masteryMonthlyAutorenewing = "google.mastery:monthly-autorenewing"
    case audiobooksUpgrade = "com.growthday.app.audiobooksupgrade"
    case selfMastery = "com.growthday.app.selfmastery"
    case gdCourses = "com.growthday.app.gdcourses"
    case productivityChallenge = "com.growthday.app.productivity_challenge"
    case confidenceMasterclass = "com.growthday.app.confidence_masterclass"
    case highPerformanceSystem = "com.growthday.app.highperformancesystem"
    case ggAddonYearly = "com.growthday.app.gg.addon.yearly"
    case influencerBusinessRecurring = "com.growthday.app.Influencerbusiness.recurring"
    case confidenceMasterclass1 = "com.growthday.app.confidence_masterclass1"
    case standardMonthly = "com.growthday.app.standard.monthly"
    case influencerBusiness = "com.growthday.app.Influencerbusiness"
    
    var displayName: String {
        switch self {
        case .audiobooksUpgradeRecurring:
            return "Audiobooks Upgrade"
        case .gdCoursesRecurring:
            return "GD Courses"
        case .allAccessAnnual, .allAccessAnnualNoTrial:
            return "All Access Annual"
        case .proNewAnnual, .proNewAnnualNoTrial:
            return "Pro New Annual"
        case .proNewMonthly:
            return "Pro New Monthly"
        case .masteryAnnual, .masteryAnnualNoTrial:
            return "Mastery Annual"
        case .masteryMonthly, .masteryMonthlyTrial:
            return "Mastery Monthly"
        case .proAnnual, .proAnnualNoTrial:
            return "Pro Annual"
        case .proMonthly, .proMonthlyNoTrial:
            return "Pro Monthly"
        case .standardAnnual, .standardAnnualNoTrial:
            return "Standard Annual"
        case .starterAnnual, .starterAnnualNoTrial:
            return "Starter Annual"
        case .starterNewAnnual:
            return "Starter New Annual"
        case .masteryAnnualAutorenewing:
            return "Mastery Annual"
        case .masteryMonthlyAutorenewing:
            return "Mastery Monthly"
        case .audiobooksUpgrade:
            return "Audiobooks Upgrade"
        case .selfMastery:
            return "Self Mastery"
        case .gdCourses:
            return "GD Courses"
        case .productivityChallenge:
            return "Productivity Challenge"
        case .confidenceMasterclass:
            return "Confidence Masterclass"
        case .highPerformanceSystem:
            return "High Performance System"
        case .ggAddonYearly:
            return "GG Addon Yearly"
        case .influencerBusinessRecurring:
            return "Influencer Business Recurring"
        case .confidenceMasterclass1:
            return "Confidence Masterclass 1"
        case .standardMonthly:
            return "Standard Monthly"
        case .influencerBusiness:
            return "Influencer Business"
        }
    }
}
