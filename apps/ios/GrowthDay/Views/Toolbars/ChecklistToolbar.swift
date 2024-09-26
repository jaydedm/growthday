import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func checklistToolbar(_ title: String? = nil, month: String, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            Text(month)
                .typography(.body)
        }
    }
}
