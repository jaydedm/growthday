import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    
    var body: some View {
        VStack {
            Text(authSession.userId ?? "").accessibilityIdentifier(TestID.userIdText)
            Button("Sign Out") {
                Task {
                    await authSession.signOut()
                }
            }.accessibilityIdentifier(TestID.Buttons.signOutButton)
        }
    }
}

#Preview {
    DashboardScreen()
}

