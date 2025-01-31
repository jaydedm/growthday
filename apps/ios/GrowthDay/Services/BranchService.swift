import Foundation
import BranchSDK
import OSLog

struct BranchService {
    static let logger = Logger(subsystem: "Branch Service", category: "Vendors")

    static let shared = Branch.getInstance()

    static var url: URL?

    static func configure() {
        Branch.getInstance().checkPasteboardOnInstall()
        
        shared.initSession { (params, error) in
            guard error == nil else {
                return logger.error("Error configuring Branch.io: \(error)")
            }
            if let params = params as? [String: AnyObject] {
                if let url =  getUrlFromParams(params) {
                    self.url = url
                }
                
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
    
    static func getUrlFromParams(_ params: [String: Any]) -> URL? {
        
        // Define an array of possible deep link keys in priority order
        let deepLinkKeys = ["$ios_deeplink_path", "$deeplink_path"]
        
        for key in deepLinkKeys {
            if let path = params[key] as? String {
                let formattedPath = path.hasPrefix("/") ? path : "/\(path)"
                if let validURL = URL(string: "\(ShareUrls.webAppUrl)\(formattedPath)") {
                    return validURL
                }
            }
        }
        
        // Handle $canonical_url
        if let canonicalUrl = params["$canonical_url"] as? String,
           let validURL = URL(string: canonicalUrl) {
            return validURL
        }
        
        // Handle +non_branch_link
        if let nonBranchLink = params["+non_branch_link"] as? String,
           let validURL = URL(string: nonBranchLink) {
            return validURL
        }
        
        return nil
        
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
