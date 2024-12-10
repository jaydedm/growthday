import Foundation
import AVFoundation
import Amplify

struct Challenge: Searchable {
    var title: String
    var description: String?
    var id: String
    var startTime: Temporal.DateTime?
    var validUntil: Temporal.DateTime?
    var assets: Items<Asset>?
    var visibility: EntityVisibility
    var entityType: EntityType
    var images: [EntityImage?]?
    var shareUrl: String? {
        "https://app.growthday.com/learn/challenges/\(id)"
    }
    var rootEntityId: String?
    var children: ChallengeDaysRelationship?
    var progress: ChallengeProgress?
    var socialProof: SocialProof?
    var recommendationId: String?
    var requiredEntitlements: [String?]? = nil

    /// Initializer for showing shallow representations of a challenge in Search and Learn UI.
    init(from entity: EntityWithoutChildren) {
        self.rootEntityId = entity.rootEntityId
        self.title = entity.title
        self.description = entity.description
        self.id = entity.id
        self.startTime = entity.startTime
        self.validUntil = entity.validUntil
        self.assets = entity.assets
        self.visibility = entity.visibility
        self.entityType = entity.entityType
        self.images = entity.images
    }
    
    init(from recommendedItem: RecommendedItem, recommendationId: String?) {
        self.rootEntityId = recommendedItem.rootEntityId
        self.title = recommendedItem.title
        self.description = recommendedItem.description
        self.id = recommendedItem.id
        self.startTime = recommendedItem.startTime
        self.validUntil = recommendedItem.validUntil
        self.visibility = recommendedItem.visibility ?? EntityVisibility.public
        self.entityType = recommendedItem.entityType
        self.images = recommendedItem.images
        self.recommendationId = recommendationId
    }
    
    init(from searchEntity: SearchHitEntity_source) {
        self.rootEntityId = searchEntity.rootEntityId
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.id = searchEntity.id
        self.startTime = searchEntity.startTime
        self.validUntil = searchEntity.validUntil
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.entityType = searchEntity.entityType
        self.images = searchEntity.images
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
    var rootEntityId: String?
    var id: String?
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
