// swiftlint:disable all
import Amplify
import Foundation

public struct MonthlyLifescore: Model {
  public let id: String
  public var healthScore: Int
  public var mentalAndEmotionalScore: Int
  public var partnerAndLoveScore: Int
  public var familyScore: Int
  public var friendScore: Int
  public var missionScore: Int
  public var experienceScore: Int
  public var spiritScore: Int
  public var financeScore: Int
  public var learningScore: Int
  public var averageScorePercentage: Int
  public var createdAt: Temporal.DateTime
  public var parentId: String?
  public var owner: String?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      healthScore: Int,
      mentalAndEmotionalScore: Int,
      partnerAndLoveScore: Int,
      familyScore: Int,
      friendScore: Int,
      missionScore: Int,
      experienceScore: Int,
      spiritScore: Int,
      financeScore: Int,
      learningScore: Int,
      averageScorePercentage: Int,
      createdAt: Temporal.DateTime,
      parentId: String? = nil,
      owner: String? = nil) {
    self.init(id: id,
      healthScore: healthScore,
      mentalAndEmotionalScore: mentalAndEmotionalScore,
      partnerAndLoveScore: partnerAndLoveScore,
      familyScore: familyScore,
      friendScore: friendScore,
      missionScore: missionScore,
      experienceScore: experienceScore,
      spiritScore: spiritScore,
      financeScore: financeScore,
      learningScore: learningScore,
      averageScorePercentage: averageScorePercentage,
      createdAt: createdAt,
      parentId: parentId,
      owner: owner,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      healthScore: Int,
      mentalAndEmotionalScore: Int,
      partnerAndLoveScore: Int,
      familyScore: Int,
      friendScore: Int,
      missionScore: Int,
      experienceScore: Int,
      spiritScore: Int,
      financeScore: Int,
      learningScore: Int,
      averageScorePercentage: Int,
      createdAt: Temporal.DateTime,
      parentId: String? = nil,
      owner: String? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.healthScore = healthScore
      self.mentalAndEmotionalScore = mentalAndEmotionalScore
      self.partnerAndLoveScore = partnerAndLoveScore
      self.familyScore = familyScore
      self.friendScore = friendScore
      self.missionScore = missionScore
      self.experienceScore = experienceScore
      self.spiritScore = spiritScore
      self.financeScore = financeScore
      self.learningScore = learningScore
      self.averageScorePercentage = averageScorePercentage
      self.createdAt = createdAt
      self.parentId = parentId
      self.owner = owner
      self.updatedAt = updatedAt
  }
}