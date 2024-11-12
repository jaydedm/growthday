import SwiftUI

struct Toolbars {
    @ToolbarContentBuilder
    static func basic(_ title: String = "", dismiss: DismissAction) -> some ToolbarContent {
        self.backButton(dismiss: dismiss)
        self.title(content: title)
    }
    
    @ToolbarContentBuilder
    static func secondary(_ title: String? = nil, dismiss: @escaping () -> Void) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            HStack {
                Image(systemName: "chevron.left")
                    .resizable()
                    .tint(.textPrimary)
                    .frame(width: 8, height: 16)
                    .navigationBarBackButtonHidden()
                    .padding(.trailing, 8)
                    .onTapGesture { dismiss() }
                
                if let title {
                    Text(title)
                        .typography(.heading3)
                        .foregroundStyle(.textPrimary)
                }
            }
        }
    }
    
    @ToolbarContentBuilder
    static func backButton(dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            // Temporarily disabling the custom back button code due to extra bottom padding being added on iOS 18. The default back button will be displayed instead.
//            Button(action: { dismiss() }) {
//                SwiftUI.Image(systemName: "chevron.left")
//                    .fontWeight(.light)
//                    .frame(width: 24, height: 24)
//            }
//            .foregroundColor(.textPrimary)
//            .navigationBarBackButtonHidden()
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
