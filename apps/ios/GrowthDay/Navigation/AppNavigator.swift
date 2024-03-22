import SwiftUI
import Rudder

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession

    var body: some View {
        switch authSession.authStatus {
        case .initializing:
            Text("loading")
        case .signedOut:
            UnauthenticatedStack()
        case .signedIn:
            AuthenticatedStack().onAppear {
                if (authSession.userId != nil) {
                    Analytics.identify(userId: authSession.userId!)
                }
            }
        }
    }
}
