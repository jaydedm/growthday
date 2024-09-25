import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func editProfileToolbar(_ title: String? = nil, onSave: @escaping () -> (), isDisabled: Bool = false, dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            Button(action: onSave) {
               Text("Save").bold()
            }.buttonStyle(.inline, isDisabled: isDisabled)
            .disabled(isDisabled)
        }
    }
}
