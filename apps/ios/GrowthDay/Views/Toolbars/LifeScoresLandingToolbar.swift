import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func lifeScoresLandingToolbar(_ title: String? = nil, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            ShareLink(item: URL(string: "https://app.growthday.com/life-scores")!, preview: SharePreview("LifeScores", image: SwiftUI.Image("GrowthDayOrangLogo"))) {
                ShareIcon()
                    .stroke(.textPrimary)
                    .frame(width: 24, height: 24)
                    .padding(.trailing, 20)
            }
        }
    }
}
