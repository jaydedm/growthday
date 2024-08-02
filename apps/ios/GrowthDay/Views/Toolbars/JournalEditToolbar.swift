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
            ShareLink(
                item: URL(string: journalShareUrl)!,
                preview: SharePreview("Journal", image: SwiftUI.Image("GrowthDayOrangLogo"))
            ) {
                ShareIcon()
                    .stroke(.gray)
                    .frame(width: 24, height: 24)
            }
            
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
