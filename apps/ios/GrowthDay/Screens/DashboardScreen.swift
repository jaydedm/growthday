import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    
    func signOut() {
        Analytics.track(event: Click(
            id: Identifiers.Screens.Dashboard.signOutButton,
            type: .button,
            name: "Sign Out"
        ))
        
        Task {
            await authSession.signOut()
            Analytics.reset()
        }
    }
    
    var body: some View {
        VStack {
            Text(authSession.userId ?? "")
                .accessibilityIdentifier(Identifiers.Screens.Dashboard.userIdText)
            
            Button("Sign Out", action: signOut)
                .accessibilityIdentifier(Identifiers.Screens.Dashboard.signOutButton)
        }
    }
}

#Preview {
    DashboardScreen()
}

