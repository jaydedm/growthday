import Foundation
import AVFoundation
import Amplify

struct Course: Searchable {
    var id: String = ""
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: List<Image>?
    var playbackContents: List<Asset>?
    var children: List<Entity>?
    var imageUrl: URL? {
        if let url = images?.first?.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    
    init(_ entity: Entity) {
        self.id = entity.id
        self.slugId = entity.slugId
        title = entity.title
        description = entity.description
        entityType = entity.entityType
        images = entity.images
        playbackContents = entity.playbackContents
        children = entity.children
    }
    
    var outline: [Outline?] {
        guard entityType == .course else { return [] }
        guard let children = children else { return [] }
        
        return children.map {child in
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
        
        children.forEach {child in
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
    
    func action(context: SearchContext) {
        if let player = context.player {
            player.add(self.AVPlayerItems)
        }
        
        if let homeNavigation = context.homeNavigation {
            homeNavigation.goBack()
        }
    }
}
    
enum Outline {
    case courseChapter(CourseChapter)
    case courseLesson(CourseLesson)
}
