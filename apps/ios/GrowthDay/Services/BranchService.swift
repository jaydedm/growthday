import Foundation
import BranchSDK
import OSLog

struct BranchService {
    static let logger = Logger(subsystem: "Branch Service", category: "Vendors")
    
    static let shared = Branch.getInstance()
    
    static func configure() {
        shared.initSession() { (params, error) in
            guard error == nil else {
                return logger.error("Error configuring Branch.io: \(error)")
            }

            logger.info("Configured Branch.io successfully")
        }
    }
    
    static func validate() {
        shared.validateSDKIntegration()
    }
    
    static func handleDeeplink(url: URL) {
        shared.handleDeepLink(url)
    }
}
