import Statsig
import RevenueCat

struct RevenueCatService {
    static func configure() {
        // Load the Statsig dynamic config to retrieve the logLevel and the API key for RC.
        let config = Statsig.getConfig("elrond")
        if (config.getValue(forKey: "revenueCatDebugLogLevel", defaultValue: true) ) {
            Purchases.logLevel = .debug
        }
        Purchases.configure(withAPIKey: config.getValue(forKey: "revenueCatApiKey", defaultValue: ""))
    }
}
