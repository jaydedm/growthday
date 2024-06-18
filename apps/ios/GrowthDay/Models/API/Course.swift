import Foundation
import AVFoundation
import Amplify

struct Course: Searchable, Playable {
    var id: String { slugId }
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
    var recentlyPlayedLessons: [RecentlyPlayedChild?]?
    var playbackPercentage: Double?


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
    init(from entity: CourseEntity, recentlyPlayedLessons: [RecentlyPlayedChild?]? = []) {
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
        self.recentlyPlayedLessons = recentlyPlayedLessons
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
    
    var lessons: [CourseLesson] {
        guard entityType == .course else { return [] }
        guard let children else { return [] }
        var lessons: [CourseLesson] = []

        children.entities.items.forEach {child in
            var playbackPercentage: Double = 0
            switch child.entityType {
            case .courseLesson:
                if let matchedChild = recentlyPlayedLessons?.first(where: { $0?.entityId == child.slugId }) {
                    playbackPercentage = matchedChild?.playbackPercentage ?? 0
                }
                lessons.append(CourseLesson(from: child, playbackPercentage: playbackPercentage))
            case .courseChapter:
                CourseChapter(child).lessons.forEach { lesson in
                    if let matchingChild = recentlyPlayedLessons?.first(where: { $0?.entityId == lesson.slugId }) {
                        lesson.playbackPercentage = matchingChild?.playbackPercentage ?? 0
                    }
                    lessons.append(lesson)
                }
            default:
                print("default: \(child) \(child.entityType)")
            }
        }
        
        return lessons.sorted(by: { $0.order < $1.order })
    }

    var AVPlayerItems: [AVPlayerItem?] {
        if let recentlyPlayedLessons = recentlyPlayedLessons, !recentlyPlayedLessons.isEmpty {

            // Find the most recent lesson
            let mostRecentLessonId = recentlyPlayedLessons.max(by: { ($0?.lastPlayedAt ?? Temporal.DateTime.now()) <= ($1?.lastPlayedAt ?? Temporal.DateTime.now()) })??.entityId

            guard let mostRecentLesson = lessons.first(where: { $0.slugId == mostRecentLessonId }) else {
                // If no most recent lesson is found, return all lessons
                let compactLessons = lessons.compactMap { $0.asAVPlayerItem() }
                return compactLessons
            }

            // Filter lessons that have order less than the most recent lesson
            let filteredLessons = lessons.filter { $0.order >= mostRecentLesson.order }
            let compactLessons = filteredLessons.compactMap { $0.asAVPlayerItem() }
            return  compactLessons

        }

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
