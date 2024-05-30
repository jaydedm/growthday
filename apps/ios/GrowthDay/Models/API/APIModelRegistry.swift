import Amplify
import Foundation

// Contains the set of classes that conforms to the `Model` protocol.

final public class APIModelRegistry: AmplifyModelRegistration {
  public let version: String = "5a14f23ff8929275f56c531b93044978"
  
  public func registerModels(registry: ModelRegistry.Type) {
    ModelRegistry.register(modelType: RecentlyPlayed.self)
  }
}
