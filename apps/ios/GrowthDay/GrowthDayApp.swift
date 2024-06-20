import SwiftUI

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel

    init() {
        do {
            StatsigService.configure()
            DatadogService.configure()
            try AmplifyConfiguration.configure()
        } catch {
            print("Failed to initialize Amplify: \(error)")
        }

        authSession = AuthSessionModel()
    }

    var body: some Scene {
        WindowGroup {
            AppNavigator()
                .environment(authSession)
        }
    }
}
