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
            .task {
                initializeSelectedTab()
                viewModel.onAppear()
            }
            .onChange(of: viewModel.selectedTab, viewModel.updateFilters)
            .tabViewStyle(.page(indexDisplayMode: .never))
            
            Spacer()
        }
        .environment(viewModel)
        .toolbar {
            Toolbars.lifeScoresHistoryToolbar("History", period: $viewModel.lifeScoresPeriod, dismiss: dismiss)
        }
        .track("LifeScores History")
    }
    
    private func initializeSelectedTab() {
        switch initialTab {
        case .daily:
            viewModel.selectedTab = tabBarItems[0]
            viewModel.filterItems = AssessmentPrompt.dailyFilters
        case .monthly:
            viewModel.selectedTab = tabBarItems[1]
            viewModel.filterItems = AssessmentPrompt.dailyFilters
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
