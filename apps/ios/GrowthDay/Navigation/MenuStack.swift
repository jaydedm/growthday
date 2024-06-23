import SwiftUI

struct MenuStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    
    var body: some View {
        Button("Sign Out") {
            Task {
                await authSession.signOut()
            }
        }
    }
}
