import Foundation
import AVFoundation
import Amplify

struct CourseChapter: Searchable {
    var id: String = ""
    var slugId: String = ""
    var courseSlugId: String? = nil
    var title: String
    var description: String?
    var entityType: EntityType
    var images: List<Image>?
    var playbackContents: List<Asset>?
    var children: List<Entity>?
    
    init(_ entity: Entity, courseSlugId: String?) {
        self.id = entity.id
        self.slugId = entity.slugId
        title = entity.title
        description = entity.description
        entityType = entity.entityType
        images = entity.images
        playbackContents = entity.playbackContents
        children = entity.children
    }
    
    var lessons: [CourseLesson] {
        guard let children = children else { return []}
        return children.map { CourseLesson($0, courseSlugId: courseSlugId) }
    }
}
