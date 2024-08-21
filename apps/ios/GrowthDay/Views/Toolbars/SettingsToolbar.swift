import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func settingsToolbar(_ title: String?, dismiss: DismissAction, buttonTitle: String = "Save", onPress: @escaping () -> ()) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            Button(buttonTitle, action: onPress)
            .buttonStyle(.primarySmall)
        }
    }
}
