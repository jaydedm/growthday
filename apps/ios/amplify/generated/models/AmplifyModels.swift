// swiftlint:disable all
import Amplify
import Foundation

// Contains the set of classes that conforms to the `Model` protocol. 

final public class AmplifyModels: AmplifyModelRegistration {
  public let version: String = "8c2d4bb87b79455e3fba078816c1c7da"
  
  public func registerModels(registry: ModelRegistry.Type) {
    ModelRegistry.register(modelType: Asset.self)
    ModelRegistry.register(modelType: Campaign.self)
    ModelRegistry.register(modelType: ChallengeProgress.self)
    ModelRegistry.register(modelType: Comment.self)
    ModelRegistry.register(modelType: DashboardCard.self)
    ModelRegistry.register(modelType: DashboardCardItem.self)
    ModelRegistry.register(modelType: DashboardProgress.self)
    ModelRegistry.register(modelType: DashboardStreak.self)
    ModelRegistry.register(modelType: Entity.self)
    ModelRegistry.register(modelType: EntityRelations.self)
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
    ModelRegistry.register(modelType: EventRsvp.self)
    ModelRegistry.register(modelType: UserProfile.self)
    ModelRegistry.register(modelType: SocialProof.self)
    ModelRegistry.register(modelType: GrowthCoinTransaction.self)
    ModelRegistry.register(modelType: Leaderboard.self)
    ModelRegistry.register(modelType: LeaderboardDashboardStreak.self)
    ModelRegistry.register(modelType: Product.self)
    ModelRegistry.register(modelType: Offering.self)
    ModelRegistry.register(modelType: OfferingProduct.self)
    ModelRegistry.register(modelType: OfferingStack.self)
    ModelRegistry.register(modelType: OfferingStackUpsell.self)
    ModelRegistry.register(modelType: Meetup.self)
    ModelRegistry.register(modelType: GiftRecipient.self)
    ModelRegistry.register(modelType: TeamMember.self)
    ModelRegistry.register(modelType: Team.self)
    ModelRegistry.register(modelType: CourseCertificate.self)
  }
}