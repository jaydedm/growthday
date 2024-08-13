// swiftlint:disable all
import Amplify
import Foundation

public struct Journal: Model {
  public let id: String
  public var owner: String?
  public var images: [JournalImage?]?
  public var datetime: Temporal.DateTime
  public var journalType: JournalType
  public var customPrompts: [String?]?
  public var responses: [String?]?
  public var parentId: String?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      owner: String? = nil,
      images: [JournalImage?]? = nil,
      datetime: Temporal.DateTime,
      journalType: JournalType,
      customPrompts: [String?]? = nil,
      responses: [String?]? = nil,
      parentId: String? = nil) {
    self.init(id: id,
      owner: owner,
      images: images,
      datetime: datetime,
      journalType: journalType,
      customPrompts: customPrompts,
      responses: responses,
      parentId: parentId,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      owner: String? = nil,
      images: [JournalImage?]? = nil,
      datetime: Temporal.DateTime,
      journalType: JournalType,
      customPrompts: [String?]? = nil,
      responses: [String?]? = nil,
      parentId: String? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.owner = owner
      self.images = images
      self.datetime = datetime
      self.journalType = journalType
      self.customPrompts = customPrompts
      self.responses = responses
      self.parentId = parentId
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}