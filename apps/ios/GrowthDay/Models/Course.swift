import Foundation
import AVFoundation

struct Course: Searchable, Playable {
    var id: String = ""
    var slugId: String? = ""
    var title: String
    var description: String?
    var entityType: EntityType?
    var images: ImageResponse?
    var playbackContents: PlaybackContentsResponse?
    var children: SearchableResponse?
    var imageUrl: URL? {
        if let url = images?.items.first?.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    
    init(_ course: any Searchable) {
        self.id = course.id
        self.slugId = course.slugId
        title = course.title
        description = course.description
        entityType = course.entityType
        images = course.images
        playbackContents = course.playbackContents
        children = course.children
    }
    
    var outline: [Outline?] {
        guard entityType == .course else { return [] }
        guard let children = children else { return [] }
        
        return children.items.map {child in
            switch child.entityType {
            case .courseLesson:
                return Outline.courseLesson(CourseLesson(child, courseSlugId: slugId))
            case .courseChapter:
                return Outline.courseChapter(CourseChapter(child, courseSlugId: slugId))
            default:
                return Outline.courseLesson(CourseLesson(child, courseSlugId: slugId))
            }
        }
    }
        
    var AVPlayerItems: [AVPlayerItem?] {
        guard entityType == .course else { return [] }
        guard let children = children else { return [] }
        var lessons: [CourseLesson] = []
        
        children.items.forEach {child in
            switch child.entityType {
            case .courseLesson:
                lessons.append(CourseLesson(child, courseSlugId: slugId))
            case .courseChapter:
                CourseChapter(child, courseSlugId: slugId).lessons.forEach { lessons.append($0) }
            default:
                print("default: \(child) \(child.entityType)")
            }
        }
        
        let compactLessons = lessons.compactMap { $0.asAVPlayerItem() }
        return compactLessons
    }
}
    
enum Outline {
    case courseChapter(CourseChapter)
    case courseLesson(CourseLesson)
}
