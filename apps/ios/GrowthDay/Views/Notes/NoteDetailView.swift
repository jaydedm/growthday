import SwiftUI
import Amplify

struct NoteDetailView: View {
    @State private var showActionSheet: Bool = false
    @Environment(\.dismiss) var dismiss
    @Binding var note: Note
    @StateObject private var debounceText = DebounceText()
    @FocusState var fieldIsFocused: Bool
    let viewModel: SearchNoteModel


    var body: some View {
        VStack(alignment: .leading) {
            NoteEntityCard(note: note, showPin: false, showChevron: false)

            ZStack(alignment: .topLeading) {
                TextEditor(text: $debounceText.text)
                    .focused($fieldIsFocused)
                    .font(.body)
                    .foregroundColor(.primary)
                    .padding(.bottom, 4)
                if debounceText.text.isEmpty {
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
                    Image(note.pinned == true ? "unpin" : "pin")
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
        .onChange(of: debounceText.debouncedText) { newValue in
            updateContent(with: newValue)
        }
        .onAppear {
            debounceText.text = note.content
        }
        .onTapGesture {
            fieldIsFocused = false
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
