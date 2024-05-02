import Foundation
import AVFoundation

struct CourseChapter: Searchable {
    var id: String = ""
    var slugId: String? = ""
    var courseSlugId: String? = nil
    var title: String
    var description: String?
    var entityType: EntityType?
    var images: ImageResponse?
    var playbackContents: PlaybackContentsResponse?
    var children: SearchableResponse?
    
    init(_ chapter: any Searchable, courseSlugId: String?) {
        self.id = chapter.id
        self.slugId = chapter.slugId
        title = chapter.title
        description = chapter.description
        entityType = chapter.entityType
        images = chapter.images
        playbackContents = chapter.playbackContents
        children = chapter.children
    }
    
    var lessons: [CourseLesson] {
        guard let children = children?.items else { return []}
        return children.map { CourseLesson($0, courseSlugId: courseSlugId) }
    }
}
