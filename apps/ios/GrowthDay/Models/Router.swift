import Foundation


struct Router {
    static func match(url: String, patterns: [String]) -> [String: String]? {
        guard let url = URL(string: url) else { return nil }
        let path = url.path

        for pattern in patterns {
            let patternComponents = pattern.split(separator: "/")
            let pathComponents = path.split(separator: "/")
            
            guard patternComponents.count == pathComponents.count else { continue }
            
            var params = [String: String]()
            var isMatch = true
            
            for (patternComponent, pathComponent) in zip(patternComponents, pathComponents) {
                if patternComponent.hasPrefix(":") {
                    let key = String(patternComponent.dropFirst())
                    params[key] = String(pathComponent)
                } else if patternComponent != pathComponent {
                    isMatch = false
                    break
                }
            }
            
            if isMatch {
                return params
            }
        }
        
        return nil
    }
}
