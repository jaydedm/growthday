import Rudder
import SwiftUI

struct AppNavigator: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.modelContext) private var modelContext
    @State private var alertPopup = AlertPopupModel()
    @State private var userProfileViewModel = UserProfileViewModel()
    @State private var isAppUpdateScreenPresented: Bool = false

    let appVersionString = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
    let minimumAppVersion = StatsigService.store(for: .minimumAppVersionIOS, defaultValue: 3.0)

    private func handleUserChange() {
        Task {
            if let user = authSession.user, let userId = user.userId,
                authSession.authStatus == .signedIn {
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
    }

    var body: some View {
        VStack {
            if isAppUpdateScreenPresented {
                AppUpdateScreen()
            } else {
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
        }
        .onAppear {
            checkAppVersion()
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

    private func checkAppVersion() {
        #if DEBUG
            return
        #endif
        guard let appVersionString = appVersionString,
              let appVersion = Double(appVersionString.split(separator: ".").prefix(2).joined(separator: ".")) else {
            isAppUpdateScreenPresented = false
            return
        }

        isAppUpdateScreenPresented = appVersion < minimumAppVersion
    }
}
