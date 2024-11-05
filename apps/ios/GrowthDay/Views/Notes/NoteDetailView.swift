import SwiftUI
import Amplify

struct NoteDetailView: View {
    let viewModel: SearchNoteModel
    @Binding var note: Note
    @State private var isActionSheetPresented: Bool = false
    @State private var editedContent: String = ""
    @Environment(\.dismiss) var dismiss
    
    
    private var hasChanges: Bool {
        return !editedContent.isEmpty && editedContent != note.content
    }
    
    init(note: Binding<Note>, viewModel: SearchNoteModel) {
        self._note = note
        self.viewModel = viewModel
        self._editedContent = State(initialValue: note.wrappedValue.content)
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            if note.parentType == .meetup{
                NoteMeetupCard(note: note, showPin: false, showChevron: false, isTappable: true)
            }else{
                NoteEntityCard(note: note, showPin: false, showChevron: false, isTappable: true)
            }
            
            HStack {
                Spacer()
                Button(action: {
                    updateContent(with: editedContent)
                    dismissKeyboard()
                }) {
                    Text("Submit")
                        .typography(.buttonSmall)
                }
                .buttonStyle(.primarySmall, isDisabled: !hasChanges)
                .disabled(!hasChanges)
            }
            
            ZStack(alignment: .topLeading) {
                RichTextEditorView(content: $editedContent)
                if editedContent.isEmpty {
                    Text("Start taking notes")
                        .padding(.top, 4)
                        .padding(.leading, 6)
                        .allowsHitTesting(false)
                        .opacity(0.3)
                }
            }
            
            Spacer()
        }
        .frame(maxWidth: .infinity)
        .padding(.horizontal)
        .toolbar { Toolbars.noteDetailToolbar(
            pinnedState: $note.pinnedState,
            isActionSheetPresented: $isActionSheetPresented,
            togglePin: togglePin,
            dismiss: dismiss)}
        .actionSheet(isPresented: $isActionSheetPresented) {
            ActionSheet(
                title: Text("Notes"),
                buttons: [
                    .destructive(Text("Delete"), action: {
                        deleteNote()
                    }),
                    .cancel()
                ]
            )
        }
        .onAppear {
            self.editedContent = note.content
        }
    }
    
    private func updateContent(with newValue: String) {
        let trimmedNewValue = newValue.trimmingCharacters(in: .whitespacesAndNewlines)
        let trimmedOldValue = note.content.trimmingCharacters(in: .whitespacesAndNewlines)
        
        if trimmedNewValue != trimmedOldValue {
            note.content = newValue
            viewModel.updateNote(note: note)
        }
    }
    
    private func togglePin() {
        note.pinnedState = note.pinnedState == .pinned ? .unpinned : .pinned
        viewModel.updateNote(note: note)
    }
    
    private func deleteNote() {
        viewModel.deleteNote(note: note)
        dismiss()
    }
}
