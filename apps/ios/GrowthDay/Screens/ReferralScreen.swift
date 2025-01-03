import Foundation
import SwiftUI

struct ReferralScreen: View {
    @Environment(\.dismiss) private var dismiss

    var isLeaderboardLinkVisible: Bool = true
    
    var body: some View {
        VStack {
            ReferralTabs(isLeaderboardLinkVisible: isLeaderboardLinkVisible)
        }
        .padding(.top, 0)
        .toolbar {
            Toolbars.basic("Ambassador Program", dismiss: dismiss)
        }
        .track("Referral")
    }
}

struct ReferralScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            ReferralScreen()
        }
    }
}
