import Foundation
import Statsig

struct StatsigService {
    static func configure() {
        var environment: StatsigEnvironment = StatsigEnvironment(tier: "production")
        
        #if DEBUG
            environment = StatsigEnvironment(tier: "dev")
        #endif
        
        Statsig.start(
            sdkKey: ProcessInfo.processInfo.environment["STATSIG_CLIENT_KEY"] ?? "",
            options: StatsigOptions(environment: environment)
        )
    }
    
    static func store(for key: ParameterStoreKey) -> String {
            let store = Statsig.getParameterStore("app_config")
            return store.getValue(forKey: key.rawValue, defaultValue: "")
        }
}

enum ParameterStoreKey: String {
    case webSubscriptionManagementUrl
    case brazeiOSAppApiKey = "brazeiOSAppApiKey"
    case brazeSDKEndpoint = "brazeSDKEndpoint"
}
