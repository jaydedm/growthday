import SwiftUI

struct MediaNoteView: View {
    @State private var noteViewModel: NoteModel
    var detailsViewHeight: Double?
    var interactiveDismissDisabled: Bool
    @State private var isFocused = false
    var onFocusChange: (Bool) -> Void
    let entityId: String
    let entityType: EntityType

    init(entityId: String, entityType: EntityType, detailsViewHeight: Double? = nil,  interactiveDismissDisabled: Bool? = false ,  onFocusChange: @escaping (Bool) -> Void) {
        _noteViewModel = State(wrappedValue: NoteModel(entityId: entityId, entityType: entityType))
        self.entityId = entityId
        self.entityType = entityType
        self.detailsViewHeight = detailsViewHeight
        self.interactiveDismissDisabled = interactiveDismissDisabled ?? false
        self.onFocusChange = onFocusChange
    }

    var body: some View {
        ZStack(alignment: .topLeading) {
            if(noteViewModel.isLoading){
                VStack{
                    SkeletonView(color: .neutral200)
                        .frame(height: 12)
                        .cornerRadius(4)
                    Spacer()
                }
                .padding(.top, 8)
                .padding(.horizontal, 4)


            }else{
                RichTextEditorView(content: $noteViewModel.noteContent.text, isDisabled: noteViewModel.isLoading, isFocused: $isFocused)
                    .onChange(of: isFocused) { newValue in
                        onFocusChange(newValue)
                        if newValue == false {
                            noteViewModel.saveNote()
                        }
                    }
                if noteViewModel.noteContent.text.isEmpty {
                    Text("Start taking notes")
                        .padding(.top, 4)
                        .padding(.leading, 6)
                        .allowsHitTesting(false)
                        .opacity(0.3)
                }
            }
        }
        .scrollDismissesKeyboard(.immediately)
        .presentationDetents(
            detailsViewHeight != nil
            ? [.height(isFocused ? 200 : detailsViewHeight!)]
            : [.large]
        )
        .interactiveDismissDisabled(interactiveDismissDisabled)
        .presentationBackgroundInteraction(.enabled(upThrough:
            detailsViewHeight != nil
            ? .height(isFocused ? 200 : detailsViewHeight!)
            : .large
        ))
        .padding(.horizontal, 4)
        .onAppear {
            noteViewModel.updateEntityId(entityId)
            if noteViewModel.noteContent.text.isEmpty{
                noteViewModel.fetchLatestNote()
            }
        }
        .onFirstAppear{
            noteViewModel.fetchLatestNote()
        }
        .onChange(of: noteViewModel.entityId) { newEntityId in
            noteViewModel.updateEntityId(newEntityId)
        }
        .onDisappear {
            isFocused = false
            noteViewModel.saveNote() // Ensure saving on exit
        }
    }
}
