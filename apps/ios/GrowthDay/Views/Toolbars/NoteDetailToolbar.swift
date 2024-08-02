import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func noteDetailToolbar(
        isNotePinned: Binding<Bool>,
        isActionSheetPresented: Binding<Bool>,
        togglePin: @escaping () -> (),
        dismiss: DismissAction
    )
        -> some ToolbarContent
    {
        self.backButton(dismiss: dismiss)
        self.title(content: "Edit Note")
        
        ToolbarItem(placement: .topBarTrailing) {
            NotesActions(isNotePinned: isNotePinned, isActionSheetPresented: isActionSheetPresented, togglePin: togglePin)
        }
    }
}

struct NotesActions: View {
    @Binding var isNotePinned: Bool
    @Binding var isActionSheetPresented: Bool
    var togglePin: () -> ()
    
    
    var body: some View {
        HStack {
            Button(action: togglePin) {
                Image(isNotePinned ? "unpin" : "pin").renderingMode(.template)
            }
            
            Button(action: {
                isActionSheetPresented = true
            }) {
                Image(systemName: "ellipsis").foregroundColor(.textPrimary)
            }
        }
    }
}
