import DatadogCore
import DatadogRUM
import Statsig

struct DatadogService {
    static func configure() {
        let config = Statsig.getConfig("elrond")
        let appID = config.getValue(forKey: "datadogAppIDiOS", defaultValue: "")
        let clientToken = config.getValue(forKey: "datadogClientTokeniOS", defaultValue: "")
        let environment = "dev"

        Datadog.initialize(
            with: Datadog.Configuration(
                clientToken: clientToken,
                env: environment
            ),
            trackingConsent: .granted
        )

        RUM.enable(
            with: RUM.Configuration(
                applicationID: appID,
                uiKitViewsPredicate: DefaultUIKitRUMViewsPredicate(),
                uiKitActionsPredicate: DefaultUIKitRUMActionsPredicate()
            )
        )
    }
}
