import Foundation
import SwiftUI

struct LifeScoresHistoryScreen: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits", action: {})
    @Environment(\.dismiss) private var dismiss: DismissAction
    let tabBarItems = [
        TabBarItem(text: "Daily Habits", action: {}),
        TabBarItem(text: "Whole Life", action: {})
    ]
    
    
    var body: some View {
        VStack {
            ZStack {
                TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                    .tint(Color.blue)
            }
            TabView(selection: $selectedTab) {
                Text("Daily History")
                    .tag(tabBarItems[0])
                Text("Whole Life History")
                    .tag(tabBarItems[1])
            }.tabViewStyle(.page(indexDisplayMode: .never))
            Spacer()
        }.toolbar {
            Toolbars.lifeScoresHistoryToolbar("History", dismiss: dismiss)
        }
    }
}
