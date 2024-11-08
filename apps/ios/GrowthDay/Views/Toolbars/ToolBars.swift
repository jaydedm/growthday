import SwiftUI

struct Toolbars {
    @ToolbarContentBuilder
    static func basic(_ title: String = "", dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        self.title(content: title)
    }
    
    @ToolbarContentBuilder
    static func backButton(dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Image(systemName: "chevron.left")
                .resizable()
                .tint(.textPrimary)
                .frame(width: 8, height: 16)
                .navigationBarBackButtonHidden()
                .onTapGesture { dismiss() }
        }
    }
    
    @ToolbarContentBuilder
    static func title(content: String?) -> some ToolbarContent {
        ToolbarItem(placement: .principal) {
            if let content {
                Text(content)
                    .typography(.heading5)
            }
        }
    }
}
