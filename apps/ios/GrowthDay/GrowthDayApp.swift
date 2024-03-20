import SwiftUI
import Amplify
import AWSCognitoAuthPlugin
import Rudder

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel
    let analytics: AnalyticsService
    
    init() {
        do {
            try Amplify.add(plugin: AWSCognitoAuthPlugin())
            try Amplify.configure()
            initializeAnalytics()
        } catch {}
        analytics = AnalyticsService()
        authSession = AuthSessionModel()
    }
    
    var body: some Scene {  
        WindowGroup {
            AppNavigator()
                .environment(authSession)
                .environment(analytics)
        }
    }
}

private func initializeAnalytics() {
    // TODO: These values should be fetched via dynamic config
    let dataPlaneUrlString = ProcessInfo.processInfo.environment["ANALYTICS_DATA_PLANE"]
    let analyticsWriteKey = ProcessInfo.processInfo.environment["ANALYTICS_WRITE_KEY"]
    let rudderConfig: RSConfig = RSConfigBuilder()
        .withDataPlaneUrl(dataPlaneUrlString)
        .build()
    
    guard let writeKey = analyticsWriteKey else {
        print("ERROR: No Ruddderstack Write Key provided")
        return
    }
    
    RSClient.getInstance(
        writeKey,
        config: rudderConfig
    )
}
