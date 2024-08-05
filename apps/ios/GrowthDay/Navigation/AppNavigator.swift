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
                Task {
                    try await RevenueCatService.handleUserChange(authSession: authSession)
                    
                    if let userId = authSession.user?.userId {
                        Analytics.identify(userId: userId)
                    }
                }
            }
        }
    }
}
