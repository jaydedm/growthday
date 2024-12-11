import SwiftUI
import SwiftData

struct JournalStack: View {
    var body: some View {
        NavigationStack {
            JournalScreen()
        }
    }
}


struct JournalStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool {
        
        if Router.match(url: deepLink, patterns: ["/journal", "/journals",
                                                  "/journal/*", "/journals/*"]) != nil {
            selectedTab.wrappedValue = .journal
            return true
        }
        
        return false
    }
}
