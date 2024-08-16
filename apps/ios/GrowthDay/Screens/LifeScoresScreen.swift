import Foundation
import SwiftUI

struct LifeScoresScreen: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits")
    @State var viewModel = LifeScoresLandingViewModel()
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
                DailyLifeScoresLandingView()
                    .tag(tabBarItems[0])
                WholeLifesScoresLandingView()
                    .tag(tabBarItems[1])
            }
            .environment(viewModel)
            .tabViewStyle(.page(indexDisplayMode: .never))
            
            Spacer()
        }
        .task { viewModel.onAppear() }
        .toolbar {
            Toolbars.lifeScoresLandingToolbar(
                "Life Scores",
                dismiss: dismiss
            )
        }
        .listStyle(PlainListStyle())
        .padding(.top)
        .background(.neutral100)
    }
}

struct LifeScoresScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            LifeScoresScreen()
        }
    }
}
