import Foundation
import AVFoundation
import Amplify

struct CourseChapter {
    var id: String = ""
    var title: String
    var order: Int
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootEntityId: String?
    var children: CourseChildrenRelationship?
    
    init(_ courseEntity: CourseEntity) {
        self.id = courseEntity.id
        self.title = courseEntity.title
        self.description = courseEntity.description
        self.entityType = courseEntity.entityType
        self.images = courseEntity.images
        self.rootEntityId = courseEntity.rootEntityId
        self.children = courseEntity.children
        self.order = courseEntity.order
    }
    
    var lessons: [CourseLesson] {
        guard let children = children?.entities.items else { return [] }
        return children.map {
            return CourseLesson(from: $0)
        }
    }
}
