import Foundation
import Amplify
import AVFoundation

@Observable
class Progress {
    /// `RecentlyPlayed` instance for the currently playing item.
    var recentlyPlayed: RecentlyPlayed? = nil
    
    /// Holds reference of the entity for the currently playing item.
    /// Used by courses to update the `children` when a course lesson is playing.
    var currentEntity: EntityWithoutChildren? = nil
    var course: CourseEntity? = nil
    
    var isCourseComplete: Bool {
        guard let recentlyPlayed else { return false }
        
        return recentlyPlayed.completeTime != nil
    }
    
    /// Check if the item exists as recently played. If not, create the recently played.
    /// For replay, the item will be recentlyPlayed. For courses, item will be recentlyPlayed.children
    @MainActor
    func create(_ item: AVPlayerItem, playbackPercentage: Double = 0) async {
        let existingRecentlyPlayed = await getRecentlyPlayed(for: item)
        
        // If no existing recently played, create one
        if existingRecentlyPlayed == nil, let currentEntity {
            recentlyPlayed = RecentlyPlayed(from: currentEntity)
            
            switch currentEntity.entityType {
            case .dailyfire:
                recentlyPlayed = RecentlyPlayed(from: currentEntity)
            case .courseLesson:
                guard let parentId = currentEntity.rootEntityId,
                      let course = await GrowthDayAPI.query(request: .getCourse(id: parentId)) else { return }
                self.course = course
                recentlyPlayed?.images = course.images
                // add RecentlyPlayedChild entry for all lessons
                recentlyPlayed?.children = course.children?.entities.items.map { lesson in
                    RecentlyPlayedChild(
                        lastPlayedAt: Temporal.DateTime.init(Date(timeIntervalSince1970: 0)),
                        playbackPercentage: playbackPercentage,
                        entityId: lesson.id
                    )
                }
            default:
                recentlyPlayed = RecentlyPlayed(from: currentEntity)
                recentlyPlayed?.images = currentEntity.images
            }
            
            if let response = await GrowthDayAPI.mutate(request: .createRecentlyPlayed(recentlyPlayed: recentlyPlayed!)!) {
                self.recentlyPlayed = response
            }
            return
        }
        
        // If the item already exists, handle progress for course lessons
        guard let currentEntity, currentEntity.entityType == .courseLesson,
              let parentId = currentEntity.rootEntityId else { return }
        
        guard let course = await GrowthDayAPI.query(request: .getCourse(id: parentId)) else { return }
        self.course = course
        
        course.children?.entities.items.forEach { lesson in
            // add RecentlyPlayedChild entry for missing lessons
            if !courseLessonHasProgress(lessonId: lesson.id) {
                recentlyPlayed?.children?.append(
                    RecentlyPlayedChild(
                        lastPlayedAt: Temporal.DateTime.init(Date(timeIntervalSince1970: 0)),
                        playbackPercentage: playbackPercentage,
                        entityId: lesson.id
                    )
                )
            }
        }
        
        await updateCoursePlaybackProgress()
    }
    
    @MainActor
    func update(_ playbackPercentage: Double) async {
        guard recentlyPlayed != nil else { return }
        
        switch currentEntity?.entityType {
        case .courseLesson:
            // Update progress for the current lesson
            if let index = recentlyPlayed!.children?.firstIndex(where: { $0?.entityId == currentEntity?.id }) {
                recentlyPlayed!.children?[index]?.playbackPercentage = playbackPercentage.rounded()
                recentlyPlayed!.children?[index]?.lastPlayedAt = Temporal.DateTime.now()
                if playbackPercentage > 95 {
                    recentlyPlayed!.children?[index]?.playbackPercentage = 100
                    if recentlyPlayed!.children?[index]?.completeTime == nil {
                        recentlyPlayed!.children?[index]?.completeTime = Temporal.DateTime.now()
                    }
                }
            }
            await updateCoursePlaybackProgress()
            return
        default:
            recentlyPlayed!.playbackPercentage = playbackPercentage
        }
        
        if let response = await GrowthDayAPI.mutate(request: .updateRecentlyPlayed(recentlyPlayed!)) {
            self.recentlyPlayed = response
        }
    }
    
    /// Checks the current instance of RecentlyPlayed to see if a lesson with this ID has been completed.
    func isCourseLessonComplete(id: String) -> Bool {
        if let lessonProgress = recentlyPlayed?.children?.first(where: { $0?.entityId == id }){
            return lessonProgress?.completeTime != nil || lessonProgress?.playbackPercentage == 100
        }
        return false
    }
    
    func forCourseLesson(id: String) -> Double {
        if let lessonProgress = recentlyPlayed?.children?.first(where: { $0?.entityId == id }),
           let playbackPercentage = lessonProgress?.playbackPercentage {
            return playbackPercentage / 100
        }
        
        return Double(0)
    }
    
    private func courseLessonHasProgress(lessonId: String?) -> Bool {
        guard let progress = self.recentlyPlayed?.children?.filter({ $0?.entityId == lessonId }) else { return false }
        return !progress.isEmpty
    }
    
    @MainActor
    private func updateCoursePlaybackProgress() async {
        guard let currentEntity, currentEntity.entityType == .courseLesson, let courseId = currentEntity.rootEntityId else {
            return
        }
        
        // Fetch course details if not already available
        if course == nil {
            course = await GrowthDayAPI.query(request: .getCourse(id: courseId))
        }
        guard let course else { return }
        
        let totalLessonCount = course.children?.entities.items.count ?? 0
        guard totalLessonCount > 0 else { return }
        
        // Calculate the overall playback percentage
        let totalProgress = recentlyPlayed?.children?.reduce(0.0) {
            $0 + ($1?.playbackPercentage ?? 0)
        } ?? 0.0
        recentlyPlayed?.playbackPercentage = (totalProgress / Double(totalLessonCount))
        
        // Check if all lessons are complete
        let allLessonsComplete = course.children?.entities.items.allSatisfy { lesson in
            if !courseLessonHasProgress(lessonId: lesson.id) {
                // add RecentlyPlayedChild entry for missing lesson
                recentlyPlayed?.children?.append(
                    RecentlyPlayedChild(
                        lastPlayedAt: Temporal.DateTime.init(Date(timeIntervalSince1970: 0)),
                        playbackPercentage: 0,
                        entityId: lesson.id
                    )
                )
                return false
            }
            let child = recentlyPlayed?.children?.first { $0?.entityId == lesson.id }
            return child??.completeTime != nil
        } ?? false
        
        // Update the completion time if all lessons are complete
        if allLessonsComplete && recentlyPlayed?.completeTime == nil {
            recentlyPlayed?.completeTime = Temporal.DateTime.now()
        }
        
        if let response = await GrowthDayAPI.mutate(request: .updateRecentlyPlayed(recentlyPlayed!)) {
            self.recentlyPlayed = response
        }
    }
    
    @MainActor
    private func getRecentlyPlayed(for item: AVPlayerItem) async -> RecentlyPlayed? {
        guard let id = await getId(for: item) else { return nil }
        guard let entity = await GrowthDayAPI.query(request: .getEntity(id: id)) else { return nil }
        self.currentEntity = entity
        
        let recentlyPlayedId = switch entity.entityType {
        case .courseLesson:
            entity.rootEntityId
        default:
            entity.id
        }
        
        
        if let recentlyPlayed = await GrowthDayAPI.query(request: .getRecentlyPlayed(entityId: recentlyPlayedId ?? entity.id)) {
            self.recentlyPlayed = recentlyPlayed.items.first
            return recentlyPlayed.items.first
        } else { return nil }
        
    }
    
    private func getId(for item: AVPlayerItem) async -> String? {
        do {
            let idItems = AVMetadataItem.metadataItems(from: item.externalMetadata, filteredByIdentifier: .commonIdentifierAssetIdentifier)
            if let id = try await idItems.first?.load(.value) as? String {
                return id
            }
        } catch { print("ERROR: Error getting metadata from AVPlayerItem")}
        return nil
    }
}
