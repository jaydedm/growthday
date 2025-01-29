import SwiftUI
import UIKit
import BranchSDK
import OSLog

@main
struct GrowthDayApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    @Environment(\.scenePhase) private var scenePhase
    @State var player = MediaPlayerModel()
    let authSession: AuthSessionModel
    let logger = Logger(subsystem: "GrowthDayApp", category: "GrowthDayApp")
    let notificationCenter = UNUserNotificationCenter.current()

    init() {
        StatsigService.configure {
            RevenueCatService.configure()

            Task {
                DatadogService.configure()
                Analytics.configure()
                BrazeService.configure()
                BranchService.configure()
            }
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
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .orientationLock()
                .onChange(of: scenePhase) {
                    if scenePhase == .active {
                        Task {
                            do {
                                try await notificationCenter.setBadgeCount(0)
                                logger.info("Successfully set badge count to 0")
                            } catch {
                                logger.warning("Failed to set badge count to 0: \(error)")
                            }
                        }
                    }
                }
            }
            .environment(player)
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

class AppDelegate: NSObject, UIApplicationDelegate {
    static var orientationLock = UIInterfaceOrientationMask.portrait

    func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask {
        return AppDelegate.orientationLock
    }
}
