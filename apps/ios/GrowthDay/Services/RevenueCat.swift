import Foundation
import Statsig
import RevenueCat
import Swift

@Observable class RevenueCatService {
    static let shared = RevenueCatService()
    var customerInfo: CustomerInfo?
    
    static func handleUserChange(authSession: AuthSessionModel) async throws {
        switch authSession.authStatus {
        case .signedIn:
            if let uuid = await authSession.fetchUUID(), 
                let (customerInfo, created) = try? await Purchases.shared.logIn(uuid) {
                    RevenueCatService.shared.customerInfo = customerInfo
            } 
        case .signedOut:
            RevenueCatService.shared.customerInfo = try? await Purchases.shared.logOut()
        default:
            break
        }
    }
    
    static func configure() {
        // Load the Statsig dynamic config to retrieve the logLevel and the API key for RC.
        let config = Statsig.getConfig("elrond")
        if (config.getValue(forKey: "revenueCatDebugLogLevel", defaultValue: true) ) {
            Purchases.logLevel = .debug
        }
        Purchases.configure(withAPIKey: config.getValue(forKey: "revenueCatApiKey", defaultValue: ""))
    }
}
