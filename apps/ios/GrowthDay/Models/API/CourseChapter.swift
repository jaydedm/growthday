import Foundation
import AVFoundation
import Amplify

struct CourseChapter {
    var slugId: String = ""
    var title: String
    var order: Int
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var children: CourseChildrenRelationship?
    
    init(_ courseEntity: CourseEntity) {
        self.slugId = courseEntity.slugId
        self.title = courseEntity.title
        self.description = courseEntity.description
        self.entityType = courseEntity.entityType
        self.images = courseEntity.images
        self.rootSlugId = courseEntity.rootSlugId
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
