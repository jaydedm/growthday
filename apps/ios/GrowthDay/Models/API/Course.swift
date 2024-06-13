import Foundation
import AVFoundation
import Amplify

struct Course: Searchable, Playable {
    var visibility: EntityVisibility
    var order: Int
    var rootSlugId: String?
    var slugId: String
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: CourseChildrenRelationship?
    
//    var outline: [Outline?] {
//        guard entityType == .course else { return [] }
//        guard let children = children else { return [] }
//        
//        return children.entities?.elements.map {child in
//            switch child.entityType {
//            case .courseLesson:
//                return Outline.courseLesson(CourseLesson(child, courseSlugId: slugId))
//            case .courseChapter:
//                return Outline.courseChapter(CourseChapter(child, courseSlugId: slugId))
//            default:
//                return Outline.courseLesson(CourseLesson(child, courseSlugId: slugId))
//            }
//        }
//    }
    
    /// Initializer for a full Course with Chapters and Lessons.
    init(from entity: CourseEntity) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
        self.order = entity.order
        self.children = entity.children
    }
    
    /// Initializer for showing shallow representations of a course in Search and Learn UI.
    init(from entity: EntityWithoutChildren) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
        self.order = entity.order
    }
        
    var AVPlayerItems: [AVPlayerItem?] {
        guard entityType == .course else { return [] }
        guard let children else { return [] }
        var lessons: [CourseLesson] = []
        
        children.entities.items.forEach {child in
            switch child.entityType {
            case .courseLesson:
                lessons.append(CourseLesson(from: child))
            case .courseChapter:
                CourseChapter(child).lessons.forEach { lessons.append($0) }
            default:
                print("default: \(child) \(child.entityType)")
            }
        }
        
        lessons.sort { $0.order < $1.order }
        let compactLessons = lessons.compactMap { $0.asAVPlayerItem() }
        return compactLessons
    }
    
    func action(context: SearchContext) async {
        if let player = context.player {
            player.mode = .portrait
            guard let entity = await GrowthDayAPI.query(request: .getCourse(id: slugId)) else { return }
            let instance = Course(from: entity)
            player.add(instance.AVPlayerItems)
        }
    }
}
    
enum Outline {
    case courseChapter(CourseChapter)
    case courseLesson(CourseLesson)
}
