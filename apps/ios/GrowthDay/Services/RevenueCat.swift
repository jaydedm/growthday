import Foundation
import Statsig
import RevenueCat
import Swift

@Observable 
class RevenueCatService {
    static let shared = RevenueCatService()
    
    static func signIn(_ userId: String) async {
        let _ = try? await Purchases.shared.logIn(userId)
    }
    
    static func signOut() {
        Task {
            try? await Purchases.shared.logOut()
        }
    }
    
    static func configure() {
        let config = Statsig.getConfig("elrond")
        let APIKey = config.getValue(forKey: "revenueCatApiKey", defaultValue: "")
        
        Purchases.logLevel = .debug
        Purchases.configure(withAPIKey: APIKey)
    }
    
    static func hasValidEntitlement(_ entitlements: [Entitlement]) async -> Bool {
        do {
            let customerInfo = try await Purchases.shared.customerInfo()
            let requiredEntitlements = Set(entitlements.map { $0.rawValue })
            let activeEntitlements = customerInfo.entitlements.active.keys
            
            return Set(activeEntitlements).intersection(requiredEntitlements).count > 0
        } catch let error {
            print("Error checking entitlements: \(error.localizedDescription)")
        }
        
        return false
    }
    
    static func currentOffering(for placement: OfferPlacement = .onboarding) async -> Offering? {
        do {
            let offerings = try await Purchases.shared.offerings()
            return offerings.currentOffering(forPlacement: placement.rawValue)
        } catch let error {
            print("Error fetching the current offering: \(error.localizedDescription)")
        }
        
        return nil
    }
    
    static var customerInfo: CustomerInfo? {
        Purchases.shared.cachedCustomerInfo
    }
    
    static func customerInfo() async -> CustomerInfo? {
        do {
            return try await Purchases.shared.customerInfo()
        } catch let error {
            print("Error fetching customer info: \(error.localizedDescription)")
        }
        
        return nil
    }
  
    static func setAttributes(_ attributes: [String:String]) {
      Task {
        Purchases.shared.attribution.setAttributes(attributes)
        let _ = try? await Purchases.shared.syncAttributesAndOfferingsIfNeeded()        
      }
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
    case none = "default"
}

enum Entitlement: String, CaseIterable {
    case starter = "subscription.starter"
    case pro = "subscription.pro"
    case mastery = "subscription.mastery"
    case none
    
    static var baseSubscription: [Entitlement] {
        [.starter, .pro, .mastery]
    }
}
