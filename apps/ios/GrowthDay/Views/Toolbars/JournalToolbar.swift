import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func journalToolBar(isPrivacyModalPresented: Binding<Bool>) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Text("Journal")
                .typography(.heading3)
        }
        
        ToolbarItem(placement: .topBarTrailing) {
            JournalEditActions(isPrivacyModalPresented: isPrivacyModalPresented)            
        }
    }
}
