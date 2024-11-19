import DatadogCore
import DatadogRUM
import DatadogCrashReporting
import Statsig

struct DatadogService {
    static func configure() {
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
                uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
                uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate(),
                urlSessionTracking: RUM.Configuration.URLSessionTracking()
            )
        )
    }
    
    static func identify(_ user: User) {
        Datadog.setUserInfo(id: user.userId, email: user.email)
    }
}
