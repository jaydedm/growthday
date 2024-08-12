import SwiftData

@Model
class UnsavedJournal {
    @Attribute(.unique) var id: String
    var responses: [String]
    var questions: [String]?
    var images: String?
    var type: String?
    
    init(id: String, responses: [String], questions: [String]? = nil, images: String? = nil, type: String? = nil) {
        self.id = id
        self.responses = responses
        self.questions = questions
        self.images = images
        self.type = type
    }
}
