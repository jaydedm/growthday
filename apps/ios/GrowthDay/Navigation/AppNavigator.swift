import Rudder
import SwiftUI

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.modelContext) private var modelContext
    @State private var alertPopup = AlertPopupModel()
    @State private var userProfileViewModel = UserProfileViewModel()
    @State private var currentScreen: MainViewStacks = .initializing

    private func handleUserChange() {
        Task {
            if let user = authSession.user, let userId = user.userId,
                authSession.authStatus == .signedIn
            {
                await signInUser(userId, user)
                await userProfileViewModel.refetch()

                transitionScreen(
                    to: userProfileViewModel.hasOnboarded && (authSession.user?.profileCompleted ?? false)
                        ? .authenticated : .onboarding)
            } else if authSession.authStatus == .signedOut {
                transitionScreen(to: .unauthenticated)
            } else if authSession.authStatus == .initializing {
                transitionScreen(to: .initializing)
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

    private func transitionScreen(to screen: MainViewStacks) {
        withAnimation {
            currentScreen = screen
        }
    }

    enum MainViewStacks {
        case initializing
        case unauthenticated
        case onboarding
        case authenticated
    }

    var body: some View {
        Group {
            switch currentScreen {
            case .initializing:
                ProgressView()
            case .unauthenticated:
                UnauthenticatedStack()
            case .onboarding:
                OnboardingStack(
                    onComplete: {
                        transitionScreen(to: .authenticated)
                    }
                )
                .environment(userProfileViewModel)
                .environment(authSession)
            case .authenticated:
                AuthenticatedStack()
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
