import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AnalyticsService.self) private var analytics
    
    var body: some View {
        VStack {
            Text(authSession.userId ?? "").accessibilityIdentifier(TestID.userIdText)
            Button("Sign Out") {
                analytics.track(event: Click(
                    id: TestID.Buttons.signOutButton,
                    type: .button,
                    name: "Sign Out"
                ))
                Task {
                    await authSession.signOut()
                    analytics.reset()
                }
            }.accessibilityIdentifier(TestID.Buttons.signOutButton)
        }
    }
}

#Preview {
    DashboardScreen()
}

