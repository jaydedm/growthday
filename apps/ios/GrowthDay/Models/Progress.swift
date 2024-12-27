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
    
    
    var isCourseComplete: Bool {
        guard let recentlyPlayed else { return false }
        
        return recentlyPlayed.playbackPercentage == 100
    }
    
    /// Check if the item exists as recently played. If not, create the recently played.
    /// For replay, the item will be recentlyPlayed. For courses, item will be recentlyPlayed.children
    @MainActor
    func create(_ item: AVPlayerItem, playbackPercentage: Double = 0) async {
        let existingRecentlyPlayed = await getRecentlyPlayed(for: item)
        
        /// Handle `RecentlyPlayed` creation for newly started courses and replays.
        if existingRecentlyPlayed == nil, let currentEntity {
            switch currentEntity.entityType {
            case .dailyfire:
                recentlyPlayed = RecentlyPlayed(from: currentEntity)
            case .courseLesson:
                guard let parentId = currentEntity.rootEntityId else { return }
                guard let parentEntity = await GrowthDayAPI.query(request: .getEntity(id: parentId)) else { return }
                
                recentlyPlayed = RecentlyPlayed(from: currentEntity)
                recentlyPlayed?.images = parentEntity.images
                recentlyPlayed?.children = [
                    RecentlyPlayedChild(lastPlayedAt: Temporal.DateTime.now(), playbackPercentage: playbackPercentage, entityId: currentEntity.id)
                ]
                
            default:
                recentlyPlayed = RecentlyPlayed(from: currentEntity)
                recentlyPlayed?.images = currentEntity.images
            }
            
            await updateCoursePlaybackProgress()
            if let response = await GrowthDayAPI.mutate(request: .createRecentlyPlayed(recentlyPlayed: recentlyPlayed!)!) {
                self.recentlyPlayed = response
            }
        }
        
        /// Handle creation of progress for `Course Lessons`
        guard existingRecentlyPlayed != nil else { return }
        if !courseLessonHasProgress() && currentEntity?.entityType == .courseLesson {
            recentlyPlayed?.children?.append(RecentlyPlayedChild(lastPlayedAt: Temporal.DateTime.now(), playbackPercentage: 0, entityId: currentEntity?.id))
            
            await updateCoursePlaybackProgress()
            if let response = await GrowthDayAPI.mutate(request: .updateRecentlyPlayed(recentlyPlayed!)) {
                self.recentlyPlayed = response
            }
        }
    }
    
    @MainActor
    func update(_ playbackPercentage: Double) async {
        guard var recentlyPlayed else { return }
        
        switch currentEntity?.entityType {
        case .courseLesson:
            // Update progress for the current lesson
            for i in 0..<(recentlyPlayed.children?.count ?? 0) {
                if recentlyPlayed.children?[i]?.entityId == currentEntity?.id {
                    recentlyPlayed.children?[i]?.playbackPercentage = playbackPercentage
                }
            }
        default:
            recentlyPlayed.playbackPercentage = playbackPercentage
        }
        
        if let response = await GrowthDayAPI.mutate(request: .updateRecentlyPlayed(recentlyPlayed)) {
            self.recentlyPlayed = response
        }
    }
    
    /// Checks the current instance of RecentlyPlayed to see if a lesson with this ID has been completed.
    func isCourseLessonComplete(id: String) -> Bool {
        let lessonProgress = forCourseLesson(id: id)
        return lessonProgress > 0.95
    }
    
    func forCourseLesson(id: String) -> Double {
        if let lessonProgress = recentlyPlayed?.children?.first(where: { $0?.entityId == id }),
           let playbackPercentage = lessonProgress?.playbackPercentage {
            return playbackPercentage / 100
        }
        
        return Double(0)
    }
    
    private func courseLessonHasProgress() -> Bool {
        guard let progress = self.recentlyPlayed?.children?.filter({ $0?.entityId == currentEntity?.id}) else { return false }
        return !progress.isEmpty
    }
    
    @MainActor
    private func updateCoursePlaybackProgress() async {
        guard let currentEntity, let courseId = currentEntity.rootEntityId else { return }
        guard currentEntity.entityType == .courseLesson else { return }
        guard let course = await GrowthDayAPI.query(request: .getCourse(id: courseId)) else { return }
        let totalLessonCount = Course(from: course).lessons.count
        let currentLessonCount = recentlyPlayed?.children?.count ?? 0
        let playbackPercentage = (Double(currentLessonCount) / Double(totalLessonCount)) * 100
        recentlyPlayed?.playbackPercentage = playbackPercentage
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
