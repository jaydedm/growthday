import SwiftUI

struct MediaNoteView: View {
    @StateObject private var noteViewModel: NoteModel
    @Environment(MediaPlayerViewState.self) private var viewState
    @FocusState private var isFocused: Bool
    @State private var isTakingNotes = false
    let entityId: String
    let entityType: EntityType
    
    init(entityId: String, entityType: EntityType) {
        _noteViewModel = StateObject(wrappedValue: NoteModel(entityId: entityId, entityType: entityType))
        self.entityId = entityId
        self.entityType = entityType
    }
    
    var body: some View {
        ZStack(alignment: .topLeading) {
            TextEditor(text: $noteViewModel.noteContent.text)
                .focused($isFocused)
                .disabled(noteViewModel.isLoading)
            
            if noteViewModel.noteContent.text.isEmpty {
                Text("Start taking notes")
                    .padding(.top, 10)
                    .padding(.leading, 6)
                    .allowsHitTesting(false)
                    .opacity(0.3)
            }
        }
        .scrollDismissesKeyboard(.immediately)
        .presentationDetents([.height(isFocused ? 200 : viewState.detailsViewHeight)])
        .interactiveDismissDisabled()
        .presentationBackgroundInteraction(.enabled(upThrough: .height(isFocused ? 200 : viewState.detailsViewHeight)))
        .padding(.horizontal, 4)
        .onAppear {
            noteViewModel.updateEntityId(entityId)
            noteViewModel.fetchNote()
        }
        .onChange(of: noteViewModel.entityId) { newEntityId in
            noteViewModel.updateEntityId(newEntityId)
        }.onChange(of: isFocused) {
            if isFocused {
                withAnimation(.snappy) {
                    viewState.isShowingDetails = false                    
                }
            }
        }
    }
}
