import SwiftUI
import Rudder

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State var alertPopup = AlertPopupModel()

    var body: some View {
        Group {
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
        .environment(alertPopup)
        .popup(isPresented:  Binding(
            get: { alertPopup.message != nil },
            set: { _ in
                alertPopup.message = nil
                alertPopup.isError = false
            }
        )) {
            AlertPopupView(alertPopup: $alertPopup)
        } customize: {
            $0.autohideIn(3)
                .type(.floater())
                .position(.top)
                .animation(.snappy)
                .appearFrom(.topSlide)
                .disappearTo(.topSlide)
        }
    }
}
