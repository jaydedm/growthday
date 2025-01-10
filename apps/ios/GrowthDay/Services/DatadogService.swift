import DatadogCore
import DatadogRUM
import DatadogCrashReporting
import Statsig
import OSLog

struct DatadogService {
    static let logger = Logger(subsystem: "DataDog", category: "Observability")
    
    static func configure() {
        logger.info("DataDogService configuration started")
        let appId = StatsigService.store(for: .datadogApplicationId, defaultValue: "")
        let clientToken = StatsigService.store(for: .datadogClientToken, defaultValue: "")
        let appEnvironment = AppEnvironment.load()

        Datadog.initialize(
            with: Datadog.Configuration(
                clientToken: clientToken,
                env: appEnvironment.rawValue
            ),
            trackingConsent: .granted
        )
        
        CrashReporting.enable()

        RUM.enable(
            with: RUM.Configuration(
                applicationID: appId,
                uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
                urlSessionTracking: RUM.Configuration.URLSessionTracking()
            )
        )
        
        logger.info("DataDogService configuration complete")
    }
    
    static func identify(_ user: User) {
        Datadog.setUserInfo(id: user.userId, email: user.email)
    }
}
