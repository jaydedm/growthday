// swiftlint:disable all
import Amplify
import Foundation

public struct DailyLifescore: Model {
  public let id: String
  public var clarityScore: Int
  public var energyScore: Int
  public var necessityScore: Int
  public var productivityScore: Int
  public var influenceScore: Int
  public var courageScore: Int
  public var movementScore: Int
  public var moodScore: Int
  public var sleepScore: Int
  public var nutritionScore: Int
  public var averageScorePercentage: Int
  public var createdAt: Temporal.DateTime
  public var owner: String?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      clarityScore: Int,
      energyScore: Int,
      necessityScore: Int,
      productivityScore: Int,
      influenceScore: Int,
      courageScore: Int,
      movementScore: Int,
      moodScore: Int,
      sleepScore: Int,
      nutritionScore: Int,
      averageScorePercentage: Int,
      createdAt: Temporal.DateTime,
      owner: String? = nil) {
    self.init(id: id,
      clarityScore: clarityScore,
      energyScore: energyScore,
      necessityScore: necessityScore,
      productivityScore: productivityScore,
      influenceScore: influenceScore,
      courageScore: courageScore,
      movementScore: movementScore,
      moodScore: moodScore,
      sleepScore: sleepScore,
      nutritionScore: nutritionScore,
      averageScorePercentage: averageScorePercentage,
      createdAt: createdAt,
      owner: owner,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      clarityScore: Int,
      energyScore: Int,
      necessityScore: Int,
      productivityScore: Int,
      influenceScore: Int,
      courageScore: Int,
      movementScore: Int,
      moodScore: Int,
      sleepScore: Int,
      nutritionScore: Int,
      averageScorePercentage: Int,
      createdAt: Temporal.DateTime,
      owner: String? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.clarityScore = clarityScore
      self.energyScore = energyScore
      self.necessityScore = necessityScore
      self.productivityScore = productivityScore
      self.influenceScore = influenceScore
      self.courageScore = courageScore
      self.movementScore = movementScore
      self.moodScore = moodScore
      self.sleepScore = sleepScore
      self.nutritionScore = nutritionScore
      self.averageScorePercentage = averageScorePercentage
      self.createdAt = createdAt
      self.owner = owner
      self.updatedAt = updatedAt
  }
}