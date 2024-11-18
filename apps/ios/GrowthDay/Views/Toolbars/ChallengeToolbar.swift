import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func challengeToolbar(_ title: String? = nil, shareUrl: String?,  dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
//        ToolbarItem(placement: .topBarTrailing) {
//            ShareButton(url: shareUrl ?? ShareUrls.challenge, title: title ?? "Challenge")
//        }
    }
}
