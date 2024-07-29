import Foundation
import SwiftUI

struct LifeScoresHistoryScreen: View {
    @State var initialTab: LifeScoreType = .daily
    @State var viewModel = ViewModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    
    let tabBarItems = [
        TabBarItem(text: "Daily Habits"),
        TabBarItem(text: "Whole Life")
    ]
    
    var body: some View {
        VStack {
            ZStack {
                TabBar(selectedTab: $viewModel.selectedTab, tabBarItems: tabBarItems)
                    .tint(Color.blue)
            }
            
            TabView(selection: $viewModel.selectedTab) {
                DailyLifeScoresHistoryView()
                    .tag(tabBarItems[0])
                WholeLifeScoresHistoryView()
                    .tag(tabBarItems[1])
            }
            .onAppear(perform: viewModel.updateFilters)
            .onAppear(perform: viewModel.onAppear)
            .onAppear(perform: setInitialSelectedTab)
            .onChange(of: viewModel.selectedTab, viewModel.updateFilters)
            .tabViewStyle(.page(indexDisplayMode: .never))
            
            Spacer()
        }
        .environment(viewModel)
        .toolbar {
            Toolbars.lifeScoresHistoryToolbar("History", period: $viewModel.lifeScoresPeriod, dismiss: dismiss)
        }
    }
    
    private func setInitialSelectedTab() {
        switch initialTab {
        case .daily:
            viewModel.selectedTab = tabBarItems[0]
        case .monthly:
            viewModel.selectedTab = tabBarItems[1]
        }
    }
}

struct LifeScoresHistoryScreenWrapper: View {
    var body: some View {
        LifeScoresHistoryScreen()
    }
}

struct LifeScoresHistoryScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
           LifeScoresHistoryScreenWrapper()
        }
    }
}
