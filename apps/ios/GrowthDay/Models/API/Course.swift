import Foundation
import AVFoundation
import Amplify

struct Course: Searchable {
    var visibility: EntityVisibility
    var order: Int
    var rootSlugId: String?
    var slugId: String
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    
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
        
    func AVPlayerItems() async -> [AVPlayerItem?] {
        let course = await GrowthDayAPI.query(request: .getCourse(id: self.slugId))

        guard entityType == .course else { return [] }
        guard let children = course?.children else { return [] }
        var lessons: [CourseLesson] = []
        
        children.entities.items.forEach {child in
            switch child.entityType {
            case .courseLesson:
                lessons.append(CourseLesson(child))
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
            player.add(await AVPlayerItems())
        }
//        
//        if let homeNavigation = context.homeNavigation {
//            homeNavigation.goBack()
//        }
    }
}
    
enum Outline {
    case courseChapter(CourseChapter)
    case courseLesson(CourseLesson)
}
