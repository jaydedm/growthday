import SwiftUI
import Combine
import Amplify

class SearchNoteModel: ObservableObject {
    @Published var notes: [Note] = []
    @Published var isLoading: Bool = false
    @Published var hasMoreData: Bool = true
    @Published var showPinned: Bool = false
    @Published var query: String = ""
    @Published var selectedEntityType: EntityType? = nil
    
    private var currentFrom: Int = 0
    private var pageSize: Int = 10
    private var nextToken: String? = nil
    private var isFetching: Bool = false
    
    init() {
    }
    
    func searchNotes() {
        self.notes = []
        self.currentFrom = 0
        self.nextToken = nil
        self.hasMoreData = true
        self.isLoading = true
        loadMoreNotes()
    }
    
    func loadMoreNotes() {
        guard !isFetching && hasMoreData else { return }
        isFetching = true

        if query.trimmingCharacters(in: .whitespaces).isEmpty && selectedEntityType == nil && !showPinned {
            // Use listNotesByOwner if no query, no selectedEntityType, and showPinned is false
            Task {
                let response = await GrowthDayAPI.query(request: .listNotesByOwner(sortDirection: "DESC", limit: pageSize, nextToken: nextToken))

                DispatchQueue.main.async {
                    if let items = response?.items {
                        self.notes.append(contentsOf: items.filter { !self.showPinned || $0.pinnedState == .pinned })
                        self.nextToken = response?.nextToken
                        self.hasMoreData = self.nextToken != nil
                    } else {
                        self.hasMoreData = false
                    }
                    self.isLoading = false
                    self.isFetching = false
                }
            }
        } else {
            // Use searchNotes with query, selectedEntityType, or showPinned
            Task {
                let response = await GrowthDayAPI.query(request: .searchNotes(query: query, entityType: selectedEntityType, from: currentFrom, size: pageSize, pinned: showPinned))

                DispatchQueue.main.async {
                    if let notes = response {
                        self.notes.append(contentsOf: notes.filter { !self.showPinned || $0.pinnedState == .pinned })
                        self.hasMoreData = notes.count == self.pageSize
                        if self.hasMoreData {
                            self.currentFrom += self.pageSize
                        }
                    } else {
                        self.hasMoreData = false
                    }
                    self.isLoading = false
                    self.isFetching = false
                }
            }
        }
    }
    
    func deleteNote(note: Note) {
        if let index = notes.firstIndex(where: { $0.id == note.id }) {
            // Optimistically remove the note from the list
            let removedNote = notes.remove(at: index)
            
            Task {
                let response = await GrowthDayAPI.mutate(request: .delete(note, authMode: .amazonCognitoUserPools))
                
                DispatchQueue.main.async {
                    if response == nil {
                        // Undo the optimistic update if the deletion fails
                        self.notes.insert(removedNote, at: index)
                    }
                }
            }
        } else {
            // Note is not in the list, perform API call without optimistic update
            Task {
                _ = await GrowthDayAPI.mutate(request: .delete(note, authMode: .amazonCognitoUserPools))
            }
        }
    }
    
    func updateNote(note: Note) {
        if let index = notes.firstIndex(where: { $0.id == note.id }) {
            // Optimistically update the note in the list
            let originalNote = notes[index]
            notes[index] = note
            
            Task {
                var _note  = note
//                _note.owner = nil
                let response = await GrowthDayAPI.mutate(request: .update(_note, authMode: .amazonCognitoUserPools))
                
                DispatchQueue.main.async {
                    if response == nil {
                        // Undo the optimistic update if the update fails
                        self.notes[index] = originalNote
                    } else {
                        // Update the note with the response from the server
                        self.notes[index] = response ?? note
                    }
                }
            }
        } else {
            // Note is not in the list, perform API call without optimistic update
            Task {
                var _note  = note
//                _note.owner = nil
                _ = await GrowthDayAPI.mutate(request: .update(_note, authMode: .amazonCognitoUserPools))
            }
        }
    }
}

extension Note: Hashable, Identifiable {
    public var id:String {self.parentId}
    public func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
    
    public static func == (lhs: Note, rhs: Note) -> Bool {
        return lhs.parentId == rhs.parentId
    }
}
