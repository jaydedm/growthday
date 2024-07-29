import SwiftUI

struct Toolbars {
    
    @ToolbarContentBuilder
    static func lifeScoresToolbar(
        _ title: String? = nil,
        selectedTab: Binding<TabBarItem>,
        dismiss: DismissAction
    ) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Button(action: { dismiss() }) {
                SwiftUI.Image(systemName: "chevron.left")
                    .fontWeight(.light)
                    .frame(width: 24, height: 24)
            }
            .foregroundColor(.textPrimary)
            .navigationBarBackButtonHidden()
        }
        ToolbarItem(placement: .principal) {
            if let title {
                Text(title)
                    .typography(.heading5)
            }
        }
        ToolbarItem(placement: .topBarTrailing) {
            ShareLink(item: URL(string: "https://app.growthday.com/life-scores")!, preview: SharePreview("LifeScores", image: SwiftUI.Image("GrowthDayOrangLogo"))) {
                ShareIcon()
                    .stroke(.textPrimary)
                    .frame(width: 24, height: 24)
                    .padding(.trailing, 20)
            }
        }
    }
    
    @ToolbarContentBuilder
    static func lifeScoresHistoryToolbar(_ title: String? = nil, period: Binding<LifeScoresPeriods>, dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Button(action: { dismiss() }) {
                SwiftUI.Image(systemName: "chevron.left")
                    .fontWeight(.light)
                    .frame(width: 24, height: 24)
            }
            .foregroundColor(.textPrimary)
            .navigationBarBackButtonHidden()
        }
        ToolbarItem(placement: .principal) {
            if let title {
                Text(title)
                    .typography(.heading5)
            }
        }
        ToolbarItem(placement: .topBarTrailing) {
            Menu {
                Picker("Time Period", selection: period, content: {
                    ForEach(LifeScoresPeriods.allCases, id: \.self) {
                        Text($0.text)
                            .tag($0)
                    }
                })
            } label: {
                ZStack {
                    RoundedRectangle(cornerRadius: 8)
                        .strokeBorder()
                        .foregroundStyle(.neutral400)
                    HStack {
                        Text(period.wrappedValue.text)
                            .typography(.bodySmall)
                            .foregroundStyle(.textPrimary)
                        Image(systemName: "chevron.down")
                            .resizable()
                            .tint(.textPrimary)
                            .frame(width: 10, height: 5)
                    }
                    .padding([.leading, .trailing], 12)
                    .padding([.bottom, .top], 8)
                }
            }
        }
    }
    
    @ToolbarContentBuilder
    static func dashboardToolbar(isShowingSearch: Binding<Bool>, isShowingBrendonAI: Binding<Bool>) -> some ToolbarContent {
        ToolbarItem(placement: .navigationBarLeading) {
            NavigationLink {
                ProfileScreen()
            } label: {
                HStack {
                    Image(systemName: "person.crop.circle")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                    Text("Hello, Striver!")
                }.foregroundColor(Color.gray)
            }
        }
        
        ToolbarItem(placement: .navigationBarTrailing) {
            HStack {
                Button( action: { isShowingBrendonAI.wrappedValue = true }) {
                    SwiftUI.Image("BrendonAI")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(height: 24)
                }
                .foregroundColor(Color.gray)
                .fullScreenCover(isPresented: isShowingBrendonAI) { BrendonAIWebView() }
                
                NavigationLink {
                    NotificationsScreen()
                } label: {
                    Image(systemName: "bell")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                        .foregroundStyle(.gray)
                }

                Button(action: {
                    Analytics.track(event: Click(id: "search", type: .button, parentId: "top-nav", name: "Search"))
                    isShowingSearch.wrappedValue = true
                }) {
                    SwiftUI.Image(systemName: "magnifyingglass")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                }
                .foregroundColor(Color.gray)
                .fullScreenCover(isPresented: isShowingSearch) { SearchScreen() }
            }
        }
    }
}

enum LifeScoresPeriods: Int, CaseIterable {
    case week = 7
    case month = 30
    case quarter = 90
    case semiAnnual = 180
    case annual = 365
    
    var text: String {
        switch self {
        case .week:
            return "7 Days"
        case .month:
            return "30 Days"
        case .quarter:
            return "3 Months"
        case .semiAnnual:
            return "6 Months"
        case .annual:
            return "12 Months"
        }
    }
}
