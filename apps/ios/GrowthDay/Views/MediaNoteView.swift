import SwiftUI

struct MediaNoteView: View {
    @State private var noteViewModel: NoteModel
    var interactiveDismissDisabled: Bool
    @State private var isFocused = false
    var onFocusChange: (Bool) -> Void
    let parentId: String
    let parentType: NoteParentType
    let entityType: EntityType?
    var keyboardAware: Bool
    
    init(
        parentId: String,
        parentType: NoteParentType,
        entityType: EntityType? = nil,
        interactiveDismissDisabled: Bool? = false,
        keyboardAware: Bool = false,
        onFocusChange: @escaping (Bool) -> Void)
    {
        _noteViewModel = State(wrappedValue: NoteModel(parentId: parentId, parentType: parentType, entityType: entityType))
        self.parentId = parentId
        self.entityType = entityType
        self.parentType = parentType
        self.keyboardAware = keyboardAware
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
                
                
            } else {
                if keyboardAware == true{
                    RichTextEditorView(content: $noteViewModel.noteContent.text, isDisabled: noteViewModel.isLoading, isFocused: $isFocused)
                        .onChange(of: isFocused) { newValue in
                            onFocusChange(newValue)
                            if newValue == false {
                                noteViewModel.saveNote()
                            }
                        }
                        .keyboardAware()
                }else{
                    RichTextEditorView(content: $noteViewModel.noteContent.text, isDisabled: noteViewModel.isLoading, isFocused: $isFocused)
                        .onChange(of: isFocused) { newValue in
                            onFocusChange(newValue)
                            if newValue == false {
                                noteViewModel.saveNote()
                            }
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
        .interactiveDismissDisabled(interactiveDismissDisabled)
        .padding(.horizontal, 4)
        .onAppear {
            noteViewModel.updateParentId(parentId)
            if noteViewModel.noteContent.text.isEmpty{
                noteViewModel.fetchLatestNote()
            }
        }
        .onFirstAppear{
            noteViewModel.fetchLatestNote()
        }
        .onChange(of: noteViewModel.parentId) { newParentId in
            noteViewModel.updateParentId(newParentId)
        }
        .onDisappear {
            isFocused = false
            noteViewModel.saveNote() // Ensure saving on exit
        }
    }
}
