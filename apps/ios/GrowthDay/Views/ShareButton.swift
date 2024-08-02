import SwiftUI

struct ShareButton: View {
    var url: String
    var title: String

    var body: some View {
        ShareLink(item: URL(string: url)!, preview: SharePreview(title, image: SwiftUI.Image("GrowthDayOrangLogo"))) {
            ShareIcon()
                .stroke(.textPrimary)
                .frame(width: 24, height: 24)
        }
    }
}
