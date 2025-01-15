import Foundation
import Statsig
import RevenueCat
import Swift
import OSLog

@Observable 
class RevenueCatService {
    static let shared = RevenueCatService()
    static var isConfigured = false

    static let logger = Logger(subsystem: "RevenueCat Service", category: "Payments")
    
    static func signIn(_ user: User) async {
        let _ = try? await Purchases.shared.logIn(user.userId!)
        if let firstName = user.firstName, let lastName = user.lastName {
            let name = "\(firstName) \(lastName)"
            Purchases.shared.attribution.setDisplayName(name)
        }
        
        if let email = user.email {
            Purchases.shared.attribution.setEmail(email)
        }
        
        if let phoneNumber = user.phoneNumber {
            Purchases.shared.attribution.setPhoneNumber(phoneNumber)
        }
    }
    
    static func signOut() {
        Task {
            try? await Purchases.shared.logOut()
        }
    }
    
    static func configure() {
        logger.info("RevenueCatService configuration started")
        let APIKey = StatsigService.store(for: .revenueCatApiKey, defaultValue: "")
        
        Purchases.logLevel = .error
        isConfigured = !APIKey.isEmpty
        Purchases.configure(withAPIKey: APIKey)
        logger.info("RevenueCatService configuration complete")
    }
    
    static func hasValidEntitlement(_ entitlements: [Entitlement], cachePolicy: CacheFetchPolicy = .notStaleCachedOrFetched) async -> Bool {
        guard entitlements != [] else { return true }
        do {
            let customerInfo = try await Purchases.shared.customerInfo(fetchPolicy: cachePolicy)
            let requiredEntitlements = Set(entitlements.map { $0.rawValue })
            let activeEntitlements = customerInfo.entitlements.active.keys
            
            let _hasValidEntitlement = Set(activeEntitlements).intersection(requiredEntitlements).count > 0
            logger.info("Entitlement check complete - hasEntitlement: \(_hasValidEntitlement), allActiveEntitlements: \(activeEntitlements)")
            return _hasValidEntitlement
        } catch let error {
            logger.error("Error checking entitlements: \(error.localizedDescription)")
        }
        
        return false
    }
    
    static func hasOneTimeOffer(_ entitlements: [Entitlement]) async -> Bool {
        guard entitlements != [] else { return false }
        
        let oneTimeOffers = entitlements.first(where: { Entitlement.oneTimeOffers.contains($0) })
        
        if oneTimeOffers != nil {
            return true
        }
        
        return false
    }
    
    static func currentOffering(for placement: OfferPlacement = .onboarding) async -> RevenueCat.Offering? {
        do {
            let offerings = try await Purchases.shared.offerings()
            let offering = offerings.currentOffering(forPlacement: placement.rawValue)
            return offering
        } catch let error {
            logger.error("Error fetching the current offering: \(error.localizedDescription)")
        }
        
        return nil
    }
    
    static func getOffering(by identifier: String) async -> RevenueCat.Offering? {
        do {
            let offerings = try await Purchases.shared.offerings()
            return offerings.offering(identifier: identifier)
        } catch let error {
            logger.error("Error fetching the current offering: \(error.localizedDescription)")
        }
        
        return nil
    }
    
    static var customerInfo: CustomerInfo? {
        Purchases.shared.cachedCustomerInfo
    }
    
    static func customerInfo(_ fetchPolicy: CacheFetchPolicy = .notStaleCachedOrFetched) async -> CustomerInfo? {
        do {
            return try await Purchases.shared.customerInfo(fetchPolicy: fetchPolicy)
        } catch let error {
            logger.error("Error fetching customer info: \(error.localizedDescription)")
        }
        
        return nil
    }
  
    static func setAttributes(_ attributes: [String:String]) async {
        Purchases.shared.attribution.setAttributes(attributes)
        let _ = try? await Purchases.shared.syncAttributesAndOfferingsIfNeeded()
        logger.info("Setting attributes complete: \(attributes)")
    }
    
    static func product(by id: String) async -> StoreProduct? {
        await Purchases.shared.products([id]).first
    }
}

enum OfferPlacement: String {
    case changeSubscription = "change-subscription"
    case onboarding = "onboarding"
    case checklist
    case lifescores
    case journal
    case mediaPlayer = "media-player"
    case none = "default"
    case brendonAI = "brendon-ai"
    case featuredVideo = "featured-video"
    case eventRSVP = "event-rsvp"
    case learnCard = "learn-card"
    case searchCard = "search-card"
}

enum Entitlement: String, CaseIterable {
    case starter = "01_STARTER"
    case pro = "01_PRO"
    case mastery = "01_MASTERY"
    case chpcActive = "03_CHPC_ACTIVE"
    case chpcNew = "03_CHPC_NEW"
    case chpcCharge = "03_CHPC_CHARGE"
    case chpcDeclaration = "03_CHPC_DECLARATION"
    case chpcLeadership = "03_CHPC_LEADERSHIP"
    case ultra = "06_ULTRA"
    case teams = "05_TEAMS"
    case audioCourses = "01_AUDIO_COURSES"
    case videoCourses = "01_VIDEO_COURSES"
    case productivityMasterclass = "02_PRODUCTIVITY_MASTERCLASS"
    case successAccelerator = "02_SUCCESS_ACCELERATOR"
    case focusDisciplineMasterclass = "02_FOCUS_DISCIPLINE_MASTERCLASS"
    case mindsetResilienceMasterclass = "02_MINDSET_RESILIENCE_MASTERCLASS"
    case secretsOfTheTop2 = "02_SECRETS_OF_THE_TOP_2"
    case hps = "02_HPS"
    case confidenceMasterClass = "02_CONFIDENCE_MASTERCLASS"
    case wealthHabitMasterclass = "02_WEALTH_HABIT_MASTERCLASS"
    case selfDisciplineMasteryCollection = "02_SELF_DISCIPLINE_MASTERY_COLLECTION"
    case hpgps = "02_HIGH_PERFORMANCE_GPS"
    case overcomeStressMasterclass = "02_OVERCOME_STRESS_MASTERCLASS"
    case advancedHumanBehaviorChangeMasterClass = "02_ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS"
    case relationshipEvent = "02_RELATIONSHIP_EVENT"
    case persuasionMasterClass = "02_PERSUASION_MASTERCLASS"
    case highPerformanceSystem = "02_HIGH_PERFORMANCE_SYSTEM"
    case nySuccessAccelerator = "02_NY_SUCCESS_ACCELERATOR"
    case performanceEdge = "02_PERFORMANCE_EDGE"
    case none
    
    static var baseSubscription: [Entitlement] {
        [.starter, .pro, .mastery]
    }
    
    static var chpcOrUltra: [Entitlement] {
        [.chpcActive, .chpcNew, .ultra]
    }
    
    static var mediaPlayback: [Entitlement] {
        [.pro, .mastery]
    }
    
    static var oneTimeOffers: [Entitlement] {
        [.nySuccessAccelerator, .selfDisciplineMasteryCollection, .performanceEdge]
    }
    
    var displayName: String {
        switch self {
            case .starter: "Starter"
            case .pro: "Pro"
            case .mastery: "Mastery"
            default: ""
        }
    }
}
