import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func noteDetailToolbar(
        pinnedState: Binding<NotePinnedState?>,
        isActionSheetPresented: Binding<Bool>,
        togglePin: @escaping () -> (),
        dismiss: DismissAction
    )
        -> some ToolbarContent
    {
        self.backButton(dismiss: dismiss)
        self.title(content: "Edit Note")
        
        ToolbarItem(placement: .topBarTrailing) {
            NotesActions(pinnedState: pinnedState, isActionSheetPresented: isActionSheetPresented, togglePin: togglePin)
        }
    }
}

struct NotesActions: View {
    @Binding var pinnedState: NotePinnedState?
    @Binding var isActionSheetPresented: Bool
    var togglePin: () -> ()
    
    
    var body: some View {
        HStack {
            Button(action: togglePin) {
                Image(pinnedState == .pinned ? "unpin" : "pin").renderingMode(.template)
            }
            
            Button(action: {
                isActionSheetPresented = true
            }) {
                Image(systemName: "ellipsis").foregroundColor(.textPrimary)
            }
        }
    }
}
