import SwiftUI

struct DashboardScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(HomeNavigation.self) private var homeNavigation
    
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
    
    func handleSearchNavigation() {
        Analytics.track(event: Click(id: "search", type: .button, parentId: "top-nav", name: "Search"))
        homeNavigation.navigate(.search)
    }
    
    var body: some View {
        VStack {
            Text(authSession.userId ?? "")
                .accessibilityIdentifier(Identifiers.Screens.Dashboard.userIdText)
            
            Button("Sign Out", action: signOut)
                .accessibilityIdentifier(Identifiers.Screens.Dashboard.signOutButton)
        }.toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: { homeNavigation.navigate(.profile) }) {
                    HStack {
                        Image(systemName: "person.crop.circle")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 32)
                        Text("Hello, Striver!")
                    }
                }
                .foregroundColor(Color.gray)
            }
            
            ToolbarItem(placement: .navigationBarTrailing) {
                HStack {
                    Button( action: { homeNavigation.navigate(.brendonAI) }) {
                        Image("BrendonAI")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 26)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: { homeNavigation.navigate(.notifications) }) {
                        Image(systemName: "bell")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 24)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: handleSearchNavigation) {
                        Image(systemName: "magnifyingglass")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 24)
                    }
                    .foregroundColor(Color.gray)
                }
            }
        }
    }
}

#Preview {
    DashboardScreen().environment(AuthSessionModel()).environment(HomeNavigation())
}

