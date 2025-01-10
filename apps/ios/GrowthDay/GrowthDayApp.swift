import SwiftUI
import UIKit
import BranchSDK

@main
struct GrowthDayApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    @State var player = MediaPlayerModel()
    let authSession: AuthSessionModel

    init() {
        StatsigService.configure() {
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

