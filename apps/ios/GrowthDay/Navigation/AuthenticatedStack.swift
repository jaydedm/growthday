import Foundation
import SwiftUI

struct AuthenticatedStack: View {
    @State var tabNavigator = TabNavigatorModel()
    @State var player = MediaPlayerModel()
    
    var body: some View {
        ZStack(alignment: .bottom) {
            MediaPlayerView().zIndex(1000).offset(y: player.isMinimized ? -70 : 0)
            TabView(selection: $tabNavigator.selectedTab) {
                HomeStack().tabItem {
                    Label("Home", systemImage: "house.fill")
                        .accessibilityIdentifier(Identifiers.MainTabNavigator.home)
                }.tag(0)
                LearnStack().tabItem {
                    Label("Learn", systemImage: "play.circle")
                        .accessibilityIdentifier(Identifiers.MainTabNavigator.learn)
                }.tag(1)
                SearchStack().tabItem {
                    Label("Search", systemImage: "magnifyingglass")
                        .accessibilityIdentifier(Identifiers.MainTabNavigator.search)
                }.tag(2)
                MenuStack().tabItem {
                    Label("Menu", systemImage: "list.bullet")
                        .accessibilityIdentifier(Identifiers.MainTabNavigator.menu)
                }.tag(3)
            }
        }.environment(tabNavigator)
            .environment(player)
    }
}

enum AuthenticatedTabItems {
    case home
    case learn
    case search
    case menu
}
