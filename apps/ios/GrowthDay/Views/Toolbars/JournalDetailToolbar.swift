import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func journalDetailToolbar(
        _ title: String,
        isActionSheetPresented: Binding<Bool>,
        dismiss: DismissAction
    ) 
        -> some ToolbarContent
    {
        self.backButton(dismiss: dismiss)
        self.title(content: title)
        
        ToolbarItem(placement: .topBarTrailing) {
            JournalDetailActions(isActionSheetPresented: isActionSheetPresented)
        }
    }
}

struct JournalDetailActions: View {
    @Binding var isActionSheetPresented: Bool
    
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
            
            Button(action: { isActionSheetPresented = true }) {
                Image(systemName: "ellipsis").foregroundColor(.textPrimary)
            }
        }
    }
}
