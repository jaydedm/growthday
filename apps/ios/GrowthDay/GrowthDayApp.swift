import SwiftUI

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel

    init() {
        StatsigService.configure()
        RevenueCatService.configure()
        
        Task {
            DatadogService.configure()
            Analytics.configure()
            BrazeService.configure()
        }
        
        try? AmplifyConfiguration.configure()
        authSession = AuthSessionModel()
    }

    var body: some Scene {
        WindowGroup {
            AppNavigator()
                .environment(authSession)
        }
    }
}
