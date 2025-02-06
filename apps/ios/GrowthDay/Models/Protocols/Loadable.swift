import Foundation

protocol Loadable: AnyObject {
    var loadingState: LoadingState { get set }
}

private var loadingStateStorage: [ObjectIdentifier: LoadingState] = [:]

extension Loadable {
    var loadingState: LoadingState {
        get {
            let id = ObjectIdentifier(self as AnyObject)
            return loadingStateStorage[id] ?? .initializing
        }
        set {
            let id = ObjectIdentifier(self as AnyObject)
            loadingStateStorage[id] = newValue
        }
    }
}

enum LoadingState: String {
    case initializing
    case loading
    case loaded
    case empty
    case error
}
