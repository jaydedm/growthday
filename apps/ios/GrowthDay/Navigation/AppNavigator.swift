import SwiftUI
import Rudder

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State var alertPopup = AlertPopupModel()
    
    private func handleUserChange() {
        Task {
            if let userId = authSession.user?.userId, authSession.authStatus == .signedIn {
                await RevenueCatService.signIn(userId)
                Analytics.identify(userId: userId)
            } else if authSession.authStatus == .signedOut {
                RevenueCatService.signOut()
            }
        }
    }

    var body: some View {
        Group {
            switch authSession.authStatus {
            case .initializing:
                ProgressView()
            case .signedOut:
                UnauthenticatedStack()
            case .signedIn:
                AuthenticatedStack()
            }
        }
        .onChange(of: authSession.user?.userId, handleUserChange)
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
