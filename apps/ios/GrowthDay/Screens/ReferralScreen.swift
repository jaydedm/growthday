import Foundation
import SwiftUI

struct ReferralScreen: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack {
            ReferralTabs()
        }
        .padding(.top, 0)
        .toolbar {
            Toolbars.basic("Referral", dismiss: dismiss)
        }
    }
}

struct ReferralScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            ReferralScreen()
        }
    }
}
