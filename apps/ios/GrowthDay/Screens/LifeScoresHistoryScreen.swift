import Foundation
import SwiftUI

struct LifeScoresHistoryScreen: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Daily Habits")
    @State var selectedFilterItem: Filterable = AssessmentPrompt.all
    @State var lifeScoresPeriod: LifeScoresPeriods = .week
    @Environment(\.dismiss) private var dismiss: DismissAction
    @State var data: [ChartData] = []
    @State var filterItems: [any Filterable] = []
    
    let tabBarItems = [
        TabBarItem(text: "Daily Habits"),
        TabBarItem(text: "Whole Life")
    ]
    
    func updateData() {
        data = (0...lifeScoresPeriod.rawValue - 1).map {
            ChartData.init(
                date: Date(timeIntervalSinceNow: TimeInterval($0).days),
                score: Int.random(in: 30...90)
            )
        }
    }
    
    func updateFilters() {
        selectedFilterItem = AssessmentPrompt.all
        
        if selectedTab.text == "Daily Habits" {
            filterItems = AssessmentPrompt.dailyFilters
        } else {
            filterItems = AssessmentPrompt.wholeLifeFilters
        }
    }
    
    var body: some View {
        VStack {
            ZStack {
                TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                    .tint(Color.blue)
            }
            
            Spacer(minLength: 20)
            
            FilterBar(selectedItem: $selectedFilterItem, filterItems: $filterItems, isShowingIcons: false)
            
            Spacer(minLength: 28)
            
            TabView(selection: $selectedTab) {
                ScrollView {
                    LifeScoreChart(data: $data)
                        .padding([.leading, .trailing], 12)
                        .frame(minHeight: 160)
                }
                .tag(tabBarItems[0])
                Text("Whole Life History")
                    .tag(tabBarItems[1])
            }
            .onAppear(perform: updateData)
            .onAppear(perform: updateFilters)
            .onChange(of: lifeScoresPeriod, updateData)
            .onChange(of: selectedTab, updateFilters)
            .tabViewStyle(.page(indexDisplayMode: .never))
            
            Spacer()
        }.toolbar {
            Toolbars.lifeScoresHistoryToolbar("History", period: $lifeScoresPeriod, dismiss: dismiss)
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
