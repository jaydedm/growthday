// swiftlint:disable all
import Amplify
import Foundation

// Contains the set of classes that conforms to the `Model` protocol. 

final public class AmplifyModels: AmplifyModelRegistration {
  public let version: String = "7b9bc049b7f4d634009da0f268264b3f"
  
  public func registerModels(registry: ModelRegistry.Type) {
    ModelRegistry.register(modelType: Asset.self)
    ModelRegistry.register(modelType: ChallengeProgress.self)
    ModelRegistry.register(modelType: Comment.self)
    ModelRegistry.register(modelType: DashboardCard.self)
    ModelRegistry.register(modelType: DashboardCardItem.self)
    ModelRegistry.register(modelType: DashboardProgress.self)
    ModelRegistry.register(modelType: DashboardStreak.self)
    ModelRegistry.register(modelType: Entity.self)
    ModelRegistry.register(modelType: EntityRelations.self)
    ModelRegistry.register(modelType: EntityTag.self)
    ModelRegistry.register(modelType: Tag.self)
    ModelRegistry.register(modelType: Message.self)
    ModelRegistry.register(modelType: ChatRoom.self)
    ModelRegistry.register(modelType: Journal.self)
    ModelRegistry.register(modelType: DailyLifescore.self)
    ModelRegistry.register(modelType: MonthlyLifescore.self)
    ModelRegistry.register(modelType: Note.self)
    ModelRegistry.register(modelType: RecentlyPlayed.self)
    ModelRegistry.register(modelType: Checklist.self)
    ModelRegistry.register(modelType: ChecklistItem.self)
    ModelRegistry.register(modelType: EntityLike.self)
    ModelRegistry.register(modelType: CommentLike.self)
    ModelRegistry.register(modelType: ActiveViewSession.self)
    ModelRegistry.register(modelType: EventRSVP.self)
    ModelRegistry.register(modelType: UserProfile.self)
    ModelRegistry.register(modelType: SocialProof.self)
    ModelRegistry.register(modelType: GrowthCoinTransaction.self)
    ModelRegistry.register(modelType: Leaderboard.self)
    ModelRegistry.register(modelType: LeaderboardDashboardStreak.self)
  }
}