import Foundation
import BranchSDK
import OSLog

struct BranchService {
    static let logger = Logger(subsystem: "Branch Service", category: "Vendors")
    
    static let shared = Branch.getInstance()
    
    static var url: URL? = nil
    
    static func configure() {
        shared.initSession() { (params, error) in
            guard error == nil else {
                return logger.error("Error configuring Branch.io: \(error)")
            }
            if let params = params as? [String: AnyObject] {
                Notification.deepLinkData.post(params)
            }
            
            logger.info("Configured Branch.io successfully")
        }
    }
    
    static func validate() {
        shared.validateSDKIntegration()
    }
    
    static func handleDeeplink(url: URL) {
        self.url = url
        shared.handleDeepLink(url)
    }
}

extension Notification {
    static let deepLinkData = Name("deepLinkData")
}


extension Notification.Name {
    
    func publisher() -> NotificationCenter.Publisher {
        NotificationCenter.default.publisher(for: self)
    }
    
    func post<T>(_ object: T) {
        NotificationCenter.default.post(name: self, object: object as AnyObject)
    }
}
