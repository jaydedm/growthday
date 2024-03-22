import SwiftUI
import Amplify
import AWSCognitoAuthPlugin
import Rudder

@main
struct GrowthDayApp: App {
    let authSession: AuthSessionModel
    
    init() {
        do {
            try Amplify.add(plugin: AWSCognitoAuthPlugin())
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

