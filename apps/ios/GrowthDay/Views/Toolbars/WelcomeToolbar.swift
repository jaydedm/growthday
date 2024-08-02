import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func welcomeToolbar(dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        ToolbarItem(placement: .principal) {
            GrowthDayLogo()
                .frame(width: 191, height: 36)
                .foregroundColor(.accent)
        }
    }
}
