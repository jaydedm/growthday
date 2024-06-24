import SwiftUI

struct MenuStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    
    var body: some View {
        Button(Identifiers.Screens.Menu.signOutButton) {
            Task {
                await authSession.signOut()
            }
        }
    }
}
