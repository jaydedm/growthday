import Foundation

enum AppEnvironment: String, CaseIterable {
    case dev
    case prod
    
    var displayName: String {
        switch self {
        case .dev:
            return "Development"
        case .prod:
            return "Production"
        }
    }
    
    static var defaultEnvironment: AppEnvironment {
        #if DEBUG
        return .dev
        #else
        return .prod
        #endif
    }
    
    static var storageKey: String {
        "appEnvironment"
    }
    
    static func load() -> AppEnvironment {
        let storedResult = UserDefaults.standard.string(forKey: self.storageKey) ?? ""
        return AppEnvironment(rawValue: storedResult) ?? defaultEnvironment
    }
    
    static func save(_ environment: AppEnvironment) {
        UserDefaults.standard.set(environment.rawValue, forKey: self.storageKey)
    }
}
