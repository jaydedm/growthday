import SwiftUI
import Combine
import Amplify

class NoteModel: ObservableObject {
    @Published var note: Note? = nil
    @Published var isLoading: Bool = true
    @Published var hasFetchedNote: Bool = false
    @Published var noteContent = DebounceText()
    @Published var entityId: String
    @Published var entityType: EntityType

    private var cancellables = Set<AnyCancellable>()

    init(entityId: String, entityType: EntityType) {
        self.entityId = entityId
        self.entityType = entityType
        fetchNote()

        // Observe debounced text changes to trigger saveNote
        noteContent.$debouncedText
            .sink { [weak self] newText in
                guard let self = self else { return }
                if self.hasFetchedNote && !newText.isEmpty {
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
        self.hasFetchedNote = false
        self.noteContent = DebounceText()
        observeDebouncedText()
        fetchNote()
    }

    // Observe debounced text changes
    private func observeDebouncedText() {
        noteContent.$debouncedText
            .sink { [weak self] newText in
                guard let self = self else { return }
                if self.hasFetchedNote && !newText.isEmpty {
                    self.saveNote()
                }
            }
            .store(in: &cancellables)
    }

    // Fetch note from API
    func fetchNote() {
        Task {
            let response = await GrowthDayAPI.query(request: .getNote(entityId: entityId))
            if let noteResponse = response?.items.first {
                DispatchQueue.main.async {
                    self.note = noteResponse
                    self.noteContent.text = noteResponse.content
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
        Task {
            if let existingNote = note {
                let trimmedContent = noteContent.debouncedText.trimmingCharacters(in: .whitespacesAndNewlines)
                if existingNote.content != trimmedContent { // Only update if content has changed
                    var updatedNote = existingNote
                    updatedNote.content = trimmedContent
                    let response = await GrowthDayAPI.mutate(request: .update(updatedNote, authMode: .amazonCognitoUserPools))
                    DispatchQueue.main.async {
                        self.note = response
                    }
                }
            } else {
                let newNote = Note(content: noteContent.debouncedText.trimmingCharacters(in: .whitespacesAndNewlines), pinned: false, entityPosition: 0, entityType: entityType, entityId: entityId)
                let response = await GrowthDayAPI.mutate(request: .create(newNote, authMode: .amazonCognitoUserPools))
                DispatchQueue.main.async {
                    self.note = response
                }
            }
        }
    }
}
