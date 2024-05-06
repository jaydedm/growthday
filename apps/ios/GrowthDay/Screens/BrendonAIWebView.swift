import SwiftUI

struct BrendonAIWebView: View {
    @Environment(HomeNavigation.self) private var homeNavigation
    
    var body: some View {
        HStack {
            Button(action: homeNavigation.goBack) {
                SwiftUI.Image(systemName: "chevron.left")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(height: 20)
                Text("Back")
            }
            Spacer()
        }.padding([.leading, .trailing], 24)
        WebView(urlString: "https://www.delphi.ai/web_embed/748d68ab-2f87-45fe-af40-d1dbeb5bf269")
        Spacer()
    }
}

#Preview {
    BrendonAIWebView().environment(HomeNavigation())
}
