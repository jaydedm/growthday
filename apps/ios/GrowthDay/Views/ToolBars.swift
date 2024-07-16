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
            Button(action: { print("Share LifeScore") }) {
                ShareIcon()
                    .stroke(.textPrimary)
                    .frame(width: 24, height: 24)
                    .padding(.trailing, 20)
            }
        }
    }
    
    @ToolbarContentBuilder
    static func lifeScoresHistoryToolbar(_ title: String? = nil, dismiss: DismissAction) -> some ToolbarContent {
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
    }
    
    @ToolbarContentBuilder
    static func dashboardToolbar(_ homeNavigation: HomeNavigation) -> some ToolbarContent {
        ToolbarItem(placement: .navigationBarLeading) {
            Button(action: { homeNavigation.navigate(.profile) }) {
                HStack {
                    SwiftUI.Image(systemName: "person.crop.circle")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                    Text("Hello, Striver!")
                }
            }
            .foregroundColor(Color.gray)
        }
        
        ToolbarItem(placement: .navigationBarTrailing) {
            HStack {
                Button( action: { homeNavigation.navigate(.brendonAI) }) {
                    SwiftUI.Image("BrendonAI")
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(height: 24)
                }
                .foregroundColor(Color.gray)
                Button(action: { homeNavigation.navigate(.notifications) }) {
                    SwiftUI.Image(systemName: "bell")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                }
                .foregroundColor(Color.gray)
                Button(action: {
                    Analytics.track(event: Click(id: "search", type: .button, parentId: "top-nav", name: "Search"))
                    homeNavigation.navigate(.search)
                }) {
                    SwiftUI.Image(systemName: "magnifyingglass")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                }
                .foregroundColor(Color.gray)
            }
        }
    }
}
