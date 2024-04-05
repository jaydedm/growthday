import SwiftUI

struct HomeStack: View {
    @State var homeNavigation = HomeNavigation()
    
    var body: some View {
        NavigationStack(path: $homeNavigation.screens) {
            DashboardScreen()
        }.fullScreenCover(isPresented: $homeNavigation.isShowingFullScreenCover) {
            homeNavigation.destinationView(for: homeNavigation.fullScreenCover )
        }.environment(homeNavigation)
    }
}

@Observable class HomeNavigation {
    var screens: [HomeScreen] = []
    var isShowingFullScreenCover = false
    var fullScreenCover: HomeScreen = .search
    
    
    func goBack() -> () {
        isShowingFullScreenCover = false
        
        if !screens.isEmpty {
            screens.removeLast()
        }
    }
    
    func navigate(_ screen: HomeScreen) {
        Analytics.screen(screen.rawValue)
        switch screen {
        case .brendonAI:
            isShowingFullScreenCover = true
            fullScreenCover = .brendonAI
        case .search:
            isShowingFullScreenCover = true
            fullScreenCover = .search
        default:
            screens.append(screen)
        }
    }
    
    @ViewBuilder
    func destinationView(for screen: HomeScreen) -> some View {
        switch screen {
        case .notifications:
            NotificationsScreen()
        case .search:
            SearchScreen()
        case .brendonAI:
            BrendonAIWebView()
        case .profile:
            ProfileScreen()
        }
    }
}

enum HomeScreen: String, Hashable {
    case notifications = "Notifications"
    case search = "Search"
    case brendonAI = "Brendon AI"
    case profile = "User Profile"
}

#Preview {
    HomeStack().environment(AuthSessionModel()).environment(HomeNavigation())
}
