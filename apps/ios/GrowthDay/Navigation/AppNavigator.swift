import SwiftUI

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession

    var body: some View {
        switch authSession.authStatus {
        case .initializing:
            Text("loading")
        case .signedOut:
            UnauthenticatedStack()
        case .signedIn:
            AuthenticatedStack()
        }
    }
}
