import Rudder
import SwiftUI


struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.modelContext) private var modelContext
    @State private var alertPopup = AlertPopupModel()
    @State private var userProfileViewModel = UserProfileViewModel()

    private func handleUserChange() {
        Task {
            if let user = authSession.user, let userId = user.userId,
                authSession.authStatus == .signedIn
            {
                await signInUser(userId, user)
                await userProfileViewModel.refetch()
            }
        }
    }

    private func signInUser(_ userId: String, _ user: User) async {
        await RevenueCatService.signIn(user)
        StatsigService.identify(user)
        DatadogService.identify(user)
        Analytics.identify(userId: userId)
        BrazeService.Identify(user)
        await BrazeService.requestNotificationPermission()
        await userProfileViewModel.refetch()
    }

    private func signOutUser() {
        RevenueCatService.signOut()
        Analytics.reset()
    }

    var body: some View {
        VStack {
            switch authSession.authStatus {
            case .initializing:
                ProgressScreen()
            case .signedOut:
                UnauthenticatedStack()
                    .animation(Animation.easeOut.delay(0.1), value: authSession.authStatus == .signedOut)
            case .signedIn:
                if authSession.user?.profileCompleted == true {
                    AuthenticatedStack()
                        .animation(Animation.easeOut.delay(0.1), value: authSession.authStatus == .signedIn)
                } else {
                    OnboardingStack()
                        .animation(Animation.easeOut.delay(0.1), value: authSession.authStatus == .signedIn)
                }
            }
        }
        .task { await authSession.onAppear() }
        .onAppear(perform: handleUserChange)
        .onChange(of: authSession.user?.userId) {
            handleUserChange()
        }
        .onChange(of: authSession.authStatus) {
            handleUserChange()
        }
        .environment(alertPopup)
        .environment(userProfileViewModel)
        .environment(authSession)
        .modelContainer(for: [
            DashboardCardItemModel.self,
            UnsavedJournal.self,
            DashboardProgressItemModel.self,
            BrickedMedia.self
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
