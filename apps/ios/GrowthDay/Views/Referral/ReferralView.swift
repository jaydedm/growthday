import Foundation
import SwiftUI

struct ReferralTabs: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Summary")

    let tabBarItems = [
        TabBarItem(text: "Summary"),
        TabBarItem(text: "Earned Rewards"),
    ]

    var body: some View {
        VStack {
            TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                .tint(Color.blue)
            TabView(selection: $selectedTab) {
                ReferralSummary()
                    .tag(tabBarItems[0])
                ReferralStats()
                    .tag(tabBarItems[1])
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .onTapGesture {
                dismissKeyboard()
            }
        }
    }
}

struct ReferralTabsPreview: PreviewProvider {
    static var previews: some View {
        ReferralTabs()
    }
}
