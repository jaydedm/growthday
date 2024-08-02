import SwiftUI

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel

    init() {
        StatsigService.configure()
        Task {
            DatadogService.configure()
        }
        Task {
            RevenueCatService.configure()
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
