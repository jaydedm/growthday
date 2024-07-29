import SwiftUI
import Amplify

struct NoteDetailView: View {
    @State private var showActionSheet: Bool = false
    @Environment(\.dismiss) var dismiss
    @Binding var note: Note
    let viewModel: SearchNoteModel

    @State private var editedContent: String = ""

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
            NoteEntityCard(note: note, showPin: false, showChevron: false)
            HStack {
                Spacer()
                Button(action: {
                    updateContent(with: editedContent)
                    dismissKeyboard()
                }) {
                    Text("Submit")
                        .typography(.buttonSmall)
                }
                .padding(.horizontal, 8)
                .padding(.top, 4)
                .cornerRadius(8)
                .disabled(!hasChanges)
            }

            ZStack(alignment: .topLeading) {
                RichTextEditorView(content: $editedContent)
                if editedContent.isEmpty {
                    Text("Start taking notes")
                        .padding(.top, 10)
                        .padding(.leading, 6)
                        .allowsHitTesting(false)
                        .opacity(0.3)
                }
            }

            Spacer()
        }
        .frame(maxWidth: .infinity)
        .padding(.horizontal)
        .navigationBarTitleDisplayMode(.inline)
        .navigationBarItems(
            trailing: HStack {
                Button(action: {
                    togglePin()
                }) {
                    Image(note.pinned == true ? "unpin" : "pin").renderingMode(.template)
                }
                Button(action: {
                    showActionSheet = true
                }) {
                    Image(systemName: "ellipsis").foregroundColor(.textPrimary)
                }
            }
        )
        .actionSheet(isPresented: $showActionSheet) {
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
        note.pinned = !note.pinned
        viewModel.updateNote(note: note)
    }

    private func deleteNote() {
        viewModel.deleteNote(note: note)
        dismiss()
    }
}
