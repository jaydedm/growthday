import Rudder
import SwiftUI

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.modelContext) private var modelContext
    @State var alertPopup = AlertPopupModel()
 
    // This is also being done in the AuthSessionModel
    private func handleUserChange() {
        Task {
            if let user = authSession.user,
                let userId = user.userId,
                authSession.authStatus == .signedIn
            {
                await RevenueCatService.signIn(userId)
                StatsigService.identify(user)
                DatadogService.identify(user)
                Analytics.identify(userId: userId)
                BrazeService.Identify(user)
            } else if authSession.authStatus == .signedOut {
                RevenueCatService.signOut()
                Analytics.reset()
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
        .onAppear { handleUserChange() }
        .onChange(of: authSession.user?.userId, handleUserChange)
        .environment(alertPopup)
        .modelContainer(for: [
            DashboardCardItemModel.self, UnsavedJournal.self,
            DashboardProgressItemModel.self,
        ])
        .popup(
            isPresented: Binding(
                get: { alertPopup.message != nil },
                set: { _ in
                    alertPopup.message = nil
                    alertPopup.isError = false
                }
            )
        ) {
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
