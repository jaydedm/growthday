import Foundation
import SwiftUI

struct LifeScoresScreen: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits")
    @Environment(\.dismiss) private var dismiss: DismissAction
    let tabBarItems = [
        TabBarItem(text: "Daily Habits"),
        TabBarItem(text: "Whole Life")
    ]
    
    var body: some View {
        VStack {
            TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                .tint(Color.blue)
            TabView(selection: $selectedTab) {
                DailyLifeScoresView()
                    .tag(tabBarItems[0])
                WholeLifesScoreView()
                    .tag(tabBarItems[1])
            }.tabViewStyle(.page(indexDisplayMode: .never))
            Spacer()
        }.toolbar {
            Toolbars.lifeScoresToolbar(
                "Life Scores",
                selectedTab: $selectedTab,
                dismiss: dismiss
            )
        }
    }
}

struct LifeScoresScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            LifeScoresScreen()            
        }
    }
}
