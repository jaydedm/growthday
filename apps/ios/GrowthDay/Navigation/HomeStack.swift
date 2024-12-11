import SwiftUI

struct HomeStack: View {
    @Binding var navigationPath: NavigationPath
    
    var body: some View {
        NavigationStack(path: $navigationPath) {
            DashboardScreen()
                .navigationDestination(for: HomeStackNavigationPath.self) { destination in
                    switch destination {
                    case .lifeScores:
                        LifeScoresScreen()
                    case .ai:
                        BrendonAIWebView(showToolbar: false)
                    }
                }
        }
    }
}

enum HomeStackNavigationPath: Hashable {
    case lifeScores
    case ai
}

struct HomeStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        HomeStack(navigationPath: .constant(navigationPath))
            .environment(AuthSessionModel())
    }
}
