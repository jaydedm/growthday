import SwiftUI
import BranchSDK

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
            BranchService.configure()
        }
        
        try? AmplifyConfiguration.configure()
        authSession = AuthSessionModel()
    }

    var body: some Scene {
        WindowGroup {
            AppNavigator()
                .environment(authSession)
                .onOpenURL(perform: BranchService.handleDeeplink)
        }
    }
}
