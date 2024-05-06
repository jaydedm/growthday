import SwiftUI
import Amplify
import AWSCognitoAuthPlugin
import AWSDataStorePlugin
import AWSAPIPlugin

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel
    
    init() {
        do {
            StatsigService.configure()
            DatadogService.configure()
            try Amplify.add(plugin: AWSCognitoAuthPlugin())
            try Amplify.add(plugin: AWSDataStorePlugin(modelRegistration: APIModelRegistry()))
            try Amplify.add(plugin: AWSAPIPlugin())
            try Amplify.configure()
            Analytics.configure()
        } catch {}
        authSession = AuthSessionModel()
    }
    
    var body: some Scene {  
        WindowGroup {
            AppNavigator()
                .environment(authSession)
        }
    }
}

