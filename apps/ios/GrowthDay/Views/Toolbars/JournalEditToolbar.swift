import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func journalEditToolbar(title: String, isPrivacyModalPresented: Binding<Bool>, dismiss: @escaping () -> Void) -> some ToolbarContent {
        
        // Use the custom dismiss closure
        self.backButton(dismiss: dismiss)
        
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            JournalEditActions(isPrivacyModalPresented: isPrivacyModalPresented)
        }
    }
    
    static func backButton(dismiss: @escaping () -> Void) -> ToolbarItem<Void, some View> {
        ToolbarItem(placement: .topBarLeading) {
            HStack {
                Button(action: { dismiss() }) {
                    SwiftUI.Image(systemName: "chevron.left")
                        .fontWeight(.light)
                        .frame(width: 24, height: 24)
                }
                .foregroundColor(.textPrimary)
                .navigationBarBackButtonHidden()
            }
        }
    }
    
    @ToolbarContentBuilder
    static func journalCreateToolbar(title: String, isPrivacyModalPresented: Binding<Bool>) -> some ToolbarContent {
                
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
//            ShareButton(url: ShareUrls.journal, title: "Journal")
            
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
