import SwiftUI

struct MediaNoteView: View {
    @StateObject private var noteViewModel: NoteModel
    @Environment(\.increaseMediaActionSpace) private var isFocused: Binding<Bool>? // Use the environment value
    @FocusState private var internalIsFocused: Bool
    let entityId: String
    let entityType: EntityType
    
    init(entityId: String, entityType: EntityType) {
        _noteViewModel = StateObject(wrappedValue: NoteModel(entityId: entityId, entityType: entityType))
        self.entityId = entityId
        self.entityType = entityType
    }
    
    var body: some View {
        ZStack(alignment: .topLeading) {
            if noteViewModel.isLoading {
                HStack {
                    Spacer()
                    ProgressView()
                    Spacer()
                }
                .frame(height: 80)
                .padding(.top, 16)
            } else {
                if noteViewModel.noteContent.text.isEmpty {
                    Text("Start taking notes")
                        .padding(.top, 10)
                        .padding(.leading, 6)
                        .opacity(0.3)
                }
                
                TextEditor(text: $noteViewModel.noteContent.text)
                    .disabled(noteViewModel.isLoading)
                    .opacity(noteViewModel.noteContent.text.isEmpty ? 0.25 : 1)
                    .focused($internalIsFocused)
                    .onChange(of: internalIsFocused) { newValue in
                        isFocused?.wrappedValue = newValue
                    }
                    // Note: TextEditor doesn't have keyboard avoidance by default, so padding is added at the bottom. This should ideally be calculated as (keyboard height - bottom safe area), but it's hardcoded for now  because this will be handled by the rich text component.
                    .padding(.bottom, internalIsFocused == true ? 224:0)
            }
        }
        .padding(.horizontal, 4)
        .onAppear {
            noteViewModel.updateEntityId(entityId)
            noteViewModel.fetchNote()
            if let isFocused = isFocused {
                internalIsFocused = isFocused.wrappedValue
            }
        }
        .onChange(of: noteViewModel.entityId) { newEntityId in
            noteViewModel.updateEntityId(newEntityId)
        }
    }
}
