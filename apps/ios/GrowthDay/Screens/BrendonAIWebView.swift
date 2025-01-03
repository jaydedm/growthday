import SwiftUI
@preconcurrency import WebKit

struct BrendonAIWebView: View {
    @Environment(\.dismiss) private var dismiss
    @State var token: String? = nil
    @State var isLoading: Bool = true
    var showToolbar: Bool = true

    var body: some View {
        NavigationView {
            VStack {
                if isLoading {
                    ProgressView()
                }
                
                if let token {
                    CustomWebView(
                        urlString: "https://www.delphi.ai/embeddable/config/748d68ab-2f87-45fe-af40-d1dbeb5bf269",
                        customUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.128 Safari/537.36 GrowthDay",
                        token: token
                    )
                }
            }
            .toolbar {
                if showToolbar {
                    Toolbars.secondary("Brendon AI", dismiss: { dismiss() })
                }
            }
            .onFirstAppear {
                Task {
                    if let response = await GrowthDayAPI.query(request: .getDelphiToken()) {
                        token = response.token
                        isLoading = false
                    }
                }
            }
            .track("Brendon AI")
        }
    }
}

struct CustomWebView: UIViewRepresentable {
    let urlString: String
    let customUserAgent: String
    let token: String
    
    func makeUIView(context: Context) -> WKWebView {
        let preferences = WKPreferences()
        preferences.javaScriptEnabled = true
        
        let configuration = WKWebViewConfiguration()
        configuration.preferences = preferences
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        
        let js = """
            function loginSSO() {
              const delphiFrame = document.getElementById('delphi-frame');
                              
              if (delphiFrame && delphiFrame.contentWindow) {
                // Send the SSO token to the Delphi iframe
                delphiFrame.contentWindow.postMessage({
                  type: 'sso_login',
                  token: '\(token)'
                    }, '*');
                }
            }
        
            document.addEventListener('DOMContentLoaded', loginSSO);  
        """
        
        let userScript = WKUserScript(source: js, injectionTime: .atDocumentEnd, forMainFrameOnly: false)
        configuration.userContentController.addUserScript(userScript)
        
        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.customUserAgent = customUserAgent
        webView.uiDelegate = context.coordinator
        
        if let url = URL(string: urlString) {
            let request = URLRequest(url: url)
            webView.load(request)
        }
        
        return webView
    }
    
    func updateUIView(_ uiView: WKWebView, context: Context) {}
    
    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }
    
    class Coordinator: NSObject, WKUIDelegate {
        var parent: CustomWebView
        
        init(_ parent: CustomWebView) {
            self.parent = parent
        }
        
        func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type:WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(.grant)
        }
    }
}
#Preview {
    BrendonAIWebView()
}
