import SwiftUI
import AWSCognitoAuthPlugin

@main
struct GrowthDayApp: App {
    let authSession = AuthSessionModel()
    
    var body: some Scene {
        WindowGroup {
            AppNavigator()
                .environment(authSession)
        }
    }
}
