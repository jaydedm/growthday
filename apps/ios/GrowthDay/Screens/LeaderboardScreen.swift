import SwiftUI

struct LeaderboardScreen: View {
    @Environment(\.dismiss) var dismiss
    @Environment(GrowthLoop.self) var growthLoop
    @State var leaderboards = Leaderboards()
    @State var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits")
    
    let tabBarItems = [
        TabBarItem(text: "Streaks"),
        TabBarItem(text: "Coins"),
        TabBarItem(text: "Ambassadors")
    ]
    
    var body: some View {
        VStack {
            TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                .tint(Color.blue)
            
            TabView(selection: $selectedTab) {
                LeaderboardStreaksView()
                    .typography(.heading5)
                    .tag(tabBarItems[0])
                LeaderboardCoinsView()
                    .typography(.heading5)
                    .tag(tabBarItems[1])
                LeaderboardReferralsView()
                    .typography(.heading5)
                    .tag(tabBarItems[2])
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .environment(leaderboards)
        }
        .background(.backgroundSecondary)
        .track("Leaderboard")
        .onFirstAppear {
            Task {
                await leaderboards.onAppear()
                await leaderboards.getOwnerLeaderboard()
            }
        }
        .toolbar {
            Toolbars.secondary("Monthly Leaderboard", dismiss: {
                growthLoop.isShowingCompletionAlert = false
                dismiss()
            })
        }
    }
}
