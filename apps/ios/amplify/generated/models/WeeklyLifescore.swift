// swiftlint:disable all
import Amplify
import Foundation

public struct WeeklyLifescore: Model {
  public let id: String
  public var clarityScore: Int
  public var energyScore: Int
  public var necessityScore: Int
  public var productivityScore: Int
  public var influenceScore: Int
  public var courageScore: Int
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
      self.averageScorePercentage = averageScorePercentage
      self.createdAt = createdAt
      self.owner = owner
      self.updatedAt = updatedAt
  }
}