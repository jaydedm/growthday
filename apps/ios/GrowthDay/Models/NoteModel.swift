import SwiftUI
import Combine
import Amplify

@Observable
class NoteModel {
    var isLoading: Bool = true
    var noteContent = DebounceText()
    
    @ObservationIgnored
    private var cancellables = Set<AnyCancellable>()
    @ObservationIgnored
    var note: Note? = nil
    @ObservationIgnored
    var parentId: String
    @ObservationIgnored
    var entityType: EntityType?
    @ObservationIgnored
    var parentType: NoteParentType
    @ObservationIgnored
    var hasFetchedNote: Bool = false
    @ObservationIgnored
    var isSaving: Bool = false
    @ObservationIgnored
    private var saveQueue = DispatchQueue(label: "noteModel.saveQueue")
    
    
    init(parentId: String, parentType: NoteParentType, entityType: EntityType?) {
        self.parentId = parentId
        self.parentType = parentType
        self.entityType = entityType
        
        // Observe debounced text changes to trigger saveNote
        noteContent.$debouncedText
            .sink { [weak self] newText in
                guard let self = self else { return }
                if self.hasFetchedNote {
                    self.saveNote()
                }
            }
            .store(in: &cancellables)
    }
    
    // Update parentId and reset state if it changes
    func updateParentId(_ parentId: String) {
        if self.parentId != parentId {
            resetState(parentId: parentId)
        }
    }
    
    // Reset state and fetch note
    private func resetState(parentId: String) {
        self.parentId = parentId
        self.note = nil
        self.isLoading = true
        self.isSaving = false
        self.noteContent.text = ""
        self.noteContent.debouncedText = ""
        fetchNote(parentId: parentId)
    }
    
    func fetchLatestNote() {
        fetchNote(parentId: parentId)
    }
    
    // Fetch note from API
    private func fetchNote(parentId: String) {
        self.isLoading = true
        
        Task {
            if let response = await GrowthDayAPI.query(request: .getNote(parentId: parentId, entityPosition: 1))?.items.first {
                DispatchQueue.main.async {
                    self.note = response
                    self.noteContent.text = response.content
                    self.isLoading = false
                    self.hasFetchedNote = true
                    
                }
            } else {
                DispatchQueue.main.async {
                    self.note = nil
                    self.noteContent.text = ""
                    self.isLoading = false
                    self.hasFetchedNote = true
                }
            }
        }
    }
    
    // Save note to API
    func saveNote() {
        // Dispatch the save operation to the serial queue
        saveQueue.async {
            if self.isSaving {
                return
            }
            self.isSaving = true
            
            let trimmedContent = self.noteContent.text.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !trimmedContent.isEmpty else {
                self.isSaving = false
                return
            }
            
            Task {
                defer { self.isSaving = false }
                
                if let existingNote = self.note {
                    if existingNote.content != trimmedContent {
                        await self.updateExistingNote(existingNote, with: trimmedContent)
                    }
                } else {
                    await self.createNewNote(with: trimmedContent)
                }
            }
        }
    }
    
    private func updateExistingNote(_ existingNote: Note, with content: String) async {
        var updatedNote = existingNote
        updatedNote.content = content
        updatedNote.owner = nil
        if let response = await GrowthDayAPI.mutate(request: .update(updatedNote, authMode: .amazonCognitoUserPools)) {
            DispatchQueue.main.async {
                self.note = response
            }
            UserDefaults.standard.set(true, forKey: "refetch-note")
        }
    }
    
    private func createNewNote(with content: String) async {
        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")"
        let newNote = Note(
            content: content,
            pinned: false,
            entityPosition: 1,
            parentType: parentType,
            parentId: parentId,
            entityId: parentId,
            entityType: entityType,
            createdAt: Temporal.DateTime.now(),
            owner: owner
        )
        
        
        if let response = await GrowthDayAPI.mutate(request: .create(newNote, authMode: .amazonCognitoUserPools)) {
            DispatchQueue.main.async {
                self.note = response
            }
            UserDefaults.standard.set(true, forKey: "refetch-note")
        }
    }
}
