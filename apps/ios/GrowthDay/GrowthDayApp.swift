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
            GeometryReader { geo in
                ZStack {
                    AppNavigator()
                        .environment(authSession)
                        .environment(\.safeAreaInsets, geo.safeAreaInsets)
                        .onOpenURL(perform: BranchService.handleDeeplink)
                }.frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
    }
}

private struct SafeAreaInsetsKey: EnvironmentKey {
    static var defaultValue: EdgeInsets = .init()
}

extension EnvironmentValues {
    var safeAreaInsets: EdgeInsets {
        get { self[SafeAreaInsetsKey.self] }
        set { self[SafeAreaInsetsKey.self] = newValue }
    }
}

