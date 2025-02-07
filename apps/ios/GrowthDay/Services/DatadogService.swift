import DatadogCore
import DatadogRUM
import DatadogCrashReporting
import Statsig
import OSLog
import AWSAPIPlugin

struct DatadogService {
    static let logger = Logger(subsystem: "DataDog", category: "Observability")

    static func configure() {
        logger.info("DataDogService configuration started")
        let appId = StatsigService.store(for: .datadogApplicationId, defaultValue: "")
        let clientToken = StatsigService.store(for: .datadogClientToken, defaultValue: "")
        let sessionSampleRate = StatsigService.store(for: .rumSessionSampleRate, defaultValue: "")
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
                sessionSampleRate: Float(sessionSampleRate) ?? 100,
                uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
                uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
                urlSessionTracking: RUM.Configuration.URLSessionTracking()
            )
        )
        
        URLSessionInstrumentation.enable(
            with: .init(
                delegateClass: AWSAPIPlugin.self
            )
        )

        logger.info("DataDogService configuration complete")
    }

    static func identify(_ user: User) {
        Datadog.setUserInfo(id: user.userId, email: user.email)
    }
}
