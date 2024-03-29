import Foundation
import SwiftUI

struct AuthenticatedStack: View {
    @State var selectedTab = 0
    @State var player = MediaPlayerModel()
    
    var body: some View {
        ZStack(alignment: .bottom) {
            MediaPlayerView().zIndex(1000).offset(y: player.isMinimized ? -70 : 0)
            
            TabView(selection: $selectedTab) {
                HomeStack().tabItem {
                    Label("Home", systemImage: "house.fill")
                        .tag(Identifiers.MainTabNavigator.home)
                }.tag(0)
                LearnStack().tabItem {
                    Label("Learn", systemImage: "play.circle")
                        .tag(Identifiers.MainTabNavigator.learn)
                }.tag(1)
                JournalStack().tabItem {
                    Label("Journal", systemImage: "book.closed")
                        .tag(Identifiers.MainTabNavigator.search)
                }.tag(2).frame(width: 24, height: 12)
                CommunityStack().tabItem {
                    Label("Community", systemImage: "person.3")
                        .tag(Identifiers.MainTabNavigator.menu)
                }.tag(3)
                MenuStack().tabItem {
                    Label("Menu", systemImage: "line.horizontal.3")
                        .tag(Identifiers.MainTabNavigator.menu)
                }.tag(4)
            }.accentColor(.accent)
        }.environment(player)
    }
}

#Preview {
    AuthenticatedStack().environment(AuthSessionModel())
}
