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
    var entityId: String
    @ObservationIgnored
    var entityType: EntityType
    @ObservationIgnored
    var hasFetchedNote: Bool = false

    init(entityId: String, entityType: EntityType) {
        self.entityId = entityId
        self.entityType = entityType
        fetchNote(entityId: entityId)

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

    // Update entityId and reset state if it changes
    func updateEntityId(_ entityId: String) {
        if self.entityId != entityId {
            resetState(entityId: entityId, entityType: self.entityType)
        }
    }

    // Reset state and fetch note
    private func resetState(entityId: String, entityType: EntityType) {
        self.entityId = entityId
        self.note = nil
        self.isLoading = true
        self.noteContent.text = ""
        self.noteContent.debouncedText = ""
        fetchNote(entityId: entityId)
    }

    // Fetch note from API
    private func fetchNote(entityId: String) {
        self.isLoading = true

        Task {
            if let response = await GrowthDayAPI.query(request: .getNote(entityId: entityId))?.items.first {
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
        let trimmedContent = noteContent.text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedContent.isEmpty else { return }

        Task {
            if let existingNote = note {
                if existingNote.content != trimmedContent {
                    updateExistingNote(existingNote, with: trimmedContent)
                }
            } else {
                createNewNote(with: trimmedContent)
            }
        }
    }

    private func updateExistingNote(_ existingNote: Note, with content: String) {
        Task {
            var updatedNote = existingNote
            updatedNote.content = content
            updatedNote.owner = nil
            if let response = await GrowthDayAPI.mutate(request: .update(updatedNote, authMode: .amazonCognitoUserPools)) {
                DispatchQueue.main.async {
                    self.note = response
                }
            }
        }
    }

    private func createNewNote(with content: String) {
        let newNote = Note(content: content, pinned: false, entityPosition: 0, entityType: entityType, entityId: entityId)

        Task {
            if let response = await GrowthDayAPI.mutate(request: .create(newNote, authMode: .amazonCognitoUserPools)) {
                DispatchQueue.main.async {
                    self.note = response
                }
                fetchNote(entityId: entityId)
            }
        }
    }
}
