import SwiftUI

struct CommunityStack: View {
    var body: some View {
        WebView(urlString: "https://community.growthday.com/c/discussion?iframe=true")
    }
}

#Preview {
    CommunityStack()
}
