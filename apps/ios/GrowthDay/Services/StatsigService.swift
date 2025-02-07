import Foundation
import Statsig
import OSLog

struct StatsigService {
    static let logger = Logger(subsystem: "StatsigService", category: "Config")

    static func configure(_ onComplete: (() -> Void)?) {
        logger.info("StatsigService Configuration started")
        var statsigEnvironment: StatsigEnvironment = StatsigEnvironment(tier: "production")
        let appEnvironment = AppEnvironment.load()

        if appEnvironment == .dev {
            statsigEnvironment = StatsigEnvironment(tier: "dev")
        }

        Statsig.start(
            sdkKey: "client-9Tj6EDqhLWjuPFONp8dhn50BntHXElQe3pc5yOVrWPM",
            options: StatsigOptions(environment: statsigEnvironment)
        ) { error in
           guard error == nil else { return }
            logger.info("StatsigService Configuration complete")
            onComplete?()
        }
    }

    static func identify(_ user: User) {
        let user = StatsigUser(userID: user.userId, email: user.email)
        Statsig.updateUser(user)
    }

    static func store<T>(for key: ParameterStoreKey, defaultValue: T) -> T where T: StatsigDynamicConfigValue {
        let store = Statsig.getParameterStore("app_config")
        return store.getValue(forKey: key.rawValue, defaultValue: defaultValue)
    }
}

enum ParameterStoreKey: String {
    case webSubscriptionManagementUrl
    case brazeApiKey
    case brazeSdkEndpoint
    case datadogApplicationId
    case datadogClientToken
    case rudderstackUrl
    case rudderstackKey
    case revenueCatApiKey
    case enforceMediaEntitlementsAt
    case minimumAppVersionIOS
    case rumSessionSampleRate
}
