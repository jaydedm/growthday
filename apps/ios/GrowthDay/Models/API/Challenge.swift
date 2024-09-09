import Foundation
import AVFoundation
import Amplify

struct Challenge: Searchable {

    var id: String { slugId }
    var title: String
    var description: String?
    var slugId: String
    var startTime: Temporal.DateTime?
    var validUntil: Temporal.DateTime?
    var assets: Items<Asset>?
    var visibility: EntityVisibility
    var entityType: EntityType
    var images: [EntityImage?]?
    var shareUrl: String? {
        "https://app.growthday.com/learn/challenges/\(slugId)"
    }
    var rootSlugId: String?
    var children: ChallengeDaysRelationship?
    var progress: ChallengeProgress?


    /// Initializer for showing shallow representations of a challenge in Search and Learn UI.
    init(from entity: EntityWithoutChildren) {
        self.rootSlugId = entity.rootSlugId
        self.title = entity.title
        self.description = entity.description
        self.slugId = entity.slugId
        self.startTime = entity.startTime
        self.validUntil = entity.validUntil
        self.assets = entity.assets
        self.visibility = entity.visibility
        self.entityType = entity.entityType
        self.images = entity.images

    }

    func action(context: SearchContext) async {

    }
}


struct ChallengeDaysRelationship: Codable {
    var entities: Items<ChallengeDay>
}


struct ChallengeDay: Codable, Identifiable {
    var children: ChallengeTasksRelationship?
    var entityType: EntityType?
    var description: String?
    var order: Int?
    var rootSlugId: String?
    var id: String? { slugId ?? nil}
    var slugId: String?
    var title: String?
    var images: [EntityImage?]?
    var visibility: EntityVisibility?
    var assets: Items<Asset>?
    var tasks: [ChallengeTask] {
        return children?.entities.items.sorted(by: { ($0.order ?? 0) < ($1.order ?? 0) }) ?? []
    }
}


extension Challenge {
    var isChallengeLive: Bool {
        guard let startTime = startTime?.foundationDate, let validUntil = validUntil?.foundationDate else {
            return false
        }
        let currentTime = Date()
        return currentTime >= startTime && currentTime <= validUntil
    }

    var isChallengeEvergreen: Bool {
        guard let validUntil = validUntil?.foundationDate else {
            return false
        }
        let currentTime = Date()
        return currentTime > validUntil
    }

    var days: [ChallengeDay] {
        return children?.entities.items.sorted(by: { ($0.order ?? 0) < ($1.order ?? 0) }) ?? []
    }

    var secondsToStart: Int {
        guard let startTime = startTime?.foundationDate else {
            return 0
        }
        let currentTime = Date()
        return Int(startTime.timeIntervalSince(currentTime))
    }

    var isInFuture: Bool {
        return secondsToStart > 0
    }
}


extension ChallengeProgress {
    var completionTime: Temporal.DateTime? {
        if let completeTime = self.completeTime {
            return completeTime
        }
        if endTime.foundationDate <= Date() {
            return endTime
        }
        return nil
    }
    
    var isComplete: Bool {
        return completionTime != nil
    }
    
    var days: [ChallengeDayProgress] {
        return children?.compactMap { $0 } ?? []
    }

    var tasks: [ChallengeTaskProgress?] {
        return days.flatMap { $0.children ?? [] }
    }

    var completedTasksCount: Int {
        return tasks.filter { $0?.completeTime != nil }.count
    }
}
