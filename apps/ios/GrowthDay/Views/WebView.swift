import SwiftUI
import WebKit

struct WebView: UIViewRepresentable {
    var urlString: String
    
    func makeUIView(context: Context) -> WKWebView {
        guard let url = URL(string: urlString) else {
            return WKWebView() // Return an empty web view if URL is invalid
        }
        let request = URLRequest(url: url)
        let wkWebView = WKWebView()
        wkWebView.load(request)
        return wkWebView
    }
    
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

#Preview {
    WebView(urlString: "https://www.delphi.ai/web_embed/748d68ab-2f87-45fe-af40-d1dbeb5bf269")
}
