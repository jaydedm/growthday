import Foundation
import AVFoundation
import Amplify

struct Course: Searchable, Playable {
    var visibility: EntityVisibility
    var order: Int
    var rootEntityId: String?
    var id: String
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: CourseChildrenRelationship?
    var recentlyPlayedLessons: [RecentlyPlayedChild?]?
    var playbackPercentage: Double?
    var recommendationId: String?
    var shareUrl: String? { nil }
    var requiredEntitlements: [String?]?

    /// Initializer for a full Course with Chapters and Lessons.
    init(from entity: CourseEntity, recentlyPlayedLessons: [RecentlyPlayedChild?]? = [], recommendationId: String? = nil) {
        self.visibility = entity.visibility
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.assets = entity.assets
        self.order = entity.order
        self.children = entity.children
        self.recentlyPlayedLessons = recentlyPlayedLessons
        self.recommendationId = recommendationId
    }

    /// Initializer for showing shallow representations of a course in Search and Learn UI.
    init(from entity: EntityWithoutChildren) {
        self.visibility = entity.visibility
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.assets = entity.assets
        self.order = entity.order
        self.order = entity.order
        self.requiredEntitlements = entity.requiredEntitlements
    }

    init(from recommendedItem: RecommendedItem, recommendationId: String?) {
        self.visibility = recommendedItem.visibility ?? EntityVisibility.public
        self.id = recommendedItem.id
        self.title = recommendedItem.title
        self.description = recommendedItem.description
        self.entityType = recommendedItem.entityType
        self.images = recommendedItem.images
        self.rootEntityId = recommendedItem.rootEntityId
        self.recommendationId = recommendationId
        self.order = recommendedItem.order ?? 0
        self.requiredEntitlements = recommendedItem.requiredEntitlements
    }

    init(from searchEntity: SearchHitEntity_source, playbackPercentage: Double? = 0) {
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.id = searchEntity.id
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.entityType = .course
        self.images = searchEntity.images
        self.rootEntityId = searchEntity.rootEntityId
        self.playbackPercentage = playbackPercentage
        self.order = searchEntity.order ?? 0
        self.requiredEntitlements = searchEntity.requiredEntitlements
    }

    var lessons: [CourseLesson] {
        guard entityType == .course else { return [] }
        guard let children else { return [] }
        var lessons: [CourseLesson] = []

        children.entities.items.forEach {child in
            var playbackPercentage: Double = 0
            switch child.entityType {
            case .courseLesson:
                if let matchedChild = recentlyPlayedLessons?.first(where: { $0?.entityId == child.id }) {
                    playbackPercentage = matchedChild?.playbackPercentage ?? 0
                }
                let _lesson = CourseLesson(
                    from: child,
                    playbackPercentage: playbackPercentage,
                    recommendationId: recommendationId)
                lessons.append(_lesson)
            case .courseChapter:
                CourseChapter(child).lessons.forEach { lesson in
                    if let matchingChild = recentlyPlayedLessons?.first(where: { $0?.entityId == lesson.id }) {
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

    /// Returns AVPlayerItems for a course starting at a single lesson.
    /// Used when changing course lessons from the outline
    func AVPlayerItems(from lesson: CourseLesson) -> [AVPlayerItem] {
        let lessons = self.lessons
        let filteredLessons = lessons.filter { $0.order >= lesson.order }
        let compactLessons = filteredLessons.compactMap { $0.asAVPlayerItem() }
        return  compactLessons
    }

    var AVPlayerItems: [AVPlayerItem?] {
        if let recentlyPlayedLessons = recentlyPlayedLessons, !recentlyPlayedLessons.isEmpty {

            // Find the most recent lesson
            let mostRecentLessonId = recentlyPlayedLessons.max(by: { ($0?.lastPlayedAt ?? Temporal.DateTime.now()) <= ($1?.lastPlayedAt ?? Temporal.DateTime.now()) })??.entityId

            guard let mostRecentLesson = lessons.first(where: { $0.id == mostRecentLessonId }) else {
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

    @MainActor
    func action(context: SearchContext) async {
        if let player = context.player {
            player.mode = .portrait
            guard let entity = await GrowthDayAPI.query(request: .getCourse(id: id)) else {
                player.errorMessage = "Course not found"
                return
            }

            if let progress = await GrowthDayAPI.query(request: .getRecentlyPlayed(entityId: id)) {
                let instance = Course(from: entity, recentlyPlayedLessons: progress.items.first?.children, recommendationId: recommendationId)
                player.add(instance.AVPlayerItems)
            } else {
                let instance = Course(from: entity, recommendationId: recommendationId)
                player.add(instance.AVPlayerItems)
            }
        }
    }
}
