import Foundation
import SwiftUI

struct ReferralTabs: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Summary")
    var isLeaderboardLinkVisible: Bool
    
    let tabBarItems = [
        TabBarItem(text: "Summary"),
        TabBarItem(text: "Earned Rewards"),
    ]

    var body: some View {
        VStack {
            TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                .tint(Color.blue)
            TabView(selection: $selectedTab) {
                VStack{
                    ScrollView(showsIndicators: false) {
                        if isLeaderboardLinkVisible{
                            NavigationLink(destination: { LeaderboardScreen() }) {
                                Text("Visit the Leaderboard")
                            }
                            .buttonStyle(.primary)
                        }
                        ReferralSummary()
                    }
                    
                }
                .padding()
                .background(.neutral50)
                .tag(tabBarItems[0])
                
                ReferralStats()
                    .tag(tabBarItems[1])
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .simultaneousGesture(
                TapGesture().onEnded { dismissKeyboard() }
            )
        }
    }
}

struct ReferralTabsPreview: PreviewProvider {
    static var previews: some View {
        ReferralTabs(isLeaderboardLinkVisible: true)
    }
}
