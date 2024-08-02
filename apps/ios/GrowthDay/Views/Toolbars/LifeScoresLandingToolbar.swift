import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func lifeScoresLandingToolbar(_ title: String? = nil, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            ShareButton(url: ShareUrls.lifescore, title: "LifeScores")
        }
    }
}
