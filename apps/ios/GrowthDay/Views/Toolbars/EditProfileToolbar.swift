import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func editProfileToolbar(_ title: String? = nil, onSave: @escaping () -> (), isDiabled: Bool = false) -> some ToolbarContent {
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            Button(action: onSave) {
               Text("Save").bold()
           }
            .disabled(isDiabled)
        }
    }
}
