import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func checklistToolbar(_ title: String? = nil, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            ShareButton(url: ShareUrls.checklist, title: "Checklist")
        }
    }
}
