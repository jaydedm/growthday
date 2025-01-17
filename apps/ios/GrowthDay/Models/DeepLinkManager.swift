import SwiftUI

protocol DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool
}

struct DeepLinkManager {
    let features: [DeepLinkFeatureManager] = [
        HomeStackDeepLinkManager(),
        LearnStackDeepLinkManager(),
        JournalStackDeepLinkManager(),
        CommunityStackDeepLinkManager(),
        YouStackDeepLinkManager()
    ]

    func handleDeepLink(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel, publicProfileId: Binding<String>) async -> Bool {
        // Convert the deep link URL to a relative path
        let relativePath = extractRelativePath(from: deepLink)
        
        // Clear navigation stack
        navigationPath.wrappedValue.removeLast(navigationPath.wrappedValue.count)
        
        // for opening user public profile
        if let params = Router.match(url: relativePath, patterns: ["/profile/:profileId"]) {
// Temporarily disabling the mini-user profile deeplink.
//            if let profileId = params["profileId"] {
//                publicProfileId.wrappedValue = profileId
//                return
//            }
        }
        
        // Pass the relative path to each handler
        for handler in features {
            if await handler.handle(deepLink: relativePath, navigationPath: navigationPath, selectedTab: selectedTab, nestedTabRawValue: nestedTabRawValue, player: player) {
                return true
            }
        }
        
        return false
    }
    
    private func extractRelativePath(from urlString: String) -> String {
        guard let url = URL(string: urlString) else { return urlString }
        
        if url.scheme == "https"{
            return url.path
        }else{
            if let host = url.host {
                // Combine the host and path to form the correct relative path
                return "/" + host + url.path
            } else if url.path.isEmpty, let range = urlString.range(of: "://") {
                // Handle cases where the host and path are both embedded in the string
                let relativePath = urlString[range.upperBound...]
                return "/" + relativePath
            } else {
                return url.path
            }
        }
    }
}
