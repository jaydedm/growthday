import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func journalEditToolbar(title: String, isPrivacyModalPresented: Binding<Bool>, dismiss: DismissAction) -> some ToolbarContent {
        
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            JournalEditActions(isPrivacyModalPresented: isPrivacyModalPresented)
        }
    }
}

struct JournalEditActions: View {
    @Binding var isPrivacyModalPresented: Bool
    
    var body: some View {
        HStack {
            ShareButton(url: ShareUrls.journal, title: "Journal")
            
            Button {
                isPrivacyModalPresented.toggle()
            } label: {
                Image(systemName: "checkmark.shield.fill")
                    .imageScale(.large)
            }
            .sheet(isPresented: $isPrivacyModalPresented) {
                JournalPrivacyModal()
                    .presentationDetents([.medium])
                    .presentationDragIndicator(.visible)
            }
        }
    }
}
