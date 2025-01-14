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
        configuration.userContentController.add(context.coordinator, name: "console")
        
        let js = """
            // Redirect console.log to our native handler
            console.log = function(message) {
                window.webkit.messageHandlers.console.postMessage(message);
            };
            
            // Implementation docs: https://github.com/delphi-ai/embed-sso-example?tab=readme-ov-file#best-practices
            class DelphiEmbed {
              constructor(iframeId, token) {
                this.iframeId = iframeId;
                this.token = token;
                this.maxRetries = 5;
                this.retryDelay = 500;
                this.loadTimeout = 10000;
                this.iframeRetries = 10;
                this.iframeRetryDelay = 200;
              }

              async findIframe() {
                let attempts = 0;

                while (attempts < this.iframeRetries) {
                  const iframe = document.getElementById(this.iframeId);
                  if (iframe) return iframe;
                  await new Promise((resolve) =>
                    setTimeout(resolve, this.iframeRetryDelay)
                  );
                  attempts++;
                }

                throw new Error(
                  `Iframe "${this.iframeId}" not found after ${this.iframeRetries} attempts`
                );
              }

              async initialize() {
                try {
                  this.iframe = await this.findIframe();
                  console.log("[DelphiEmbed] Found iframe, starting initialization");
                } catch (error) {
                  console.error("[DelphiEmbed]", error);
                  throw error;
                }

                return new Promise((resolve, reject) => {
                  let retryCount = 0;

                  const validateLocation = () => {
                    try {
                      const win = this.iframe.contentWindow;
                      return (
                        win?.location?.href !== "about:blank" &&
                        win?.location?.protocol !== "about:" &&
                        win?.location?.origin !== "null"
                      );
                    } catch (e) {
                      return false;
                    }
                  };

                  const validateContent = () => {
                    try {
                      const win = this.iframe.contentWindow;
                      if (!win?.document) return false;

                      return !!(
                        win.document.querySelector(".delphi-talk-main-content") ||
                        win.document.querySelector(".delphi-call-content") ||
                        win.document.querySelector(".delphi-profile-container")
                      );
                    } catch (e) {
                      return false;
                    }
                  };

                  const checkContent = () => {
                    if (validateContent()) {
                      clearTimeout(loadTimeout);
                      this.iframe.contentWindow.postMessage(
                        { type: "sso_login", token: this.token },
                        "*"
                      );
                      console.log("[DelphiEmbed] SSO token sent successfully");
                      resolve();
                      return true;
                    }
                    return false;
                  };

                  const retryCheck = () => {
                    if (retryCount >= this.maxRetries) {
                      clearTimeout(loadTimeout);
                      reject(
                        new Error("Failed to load iframe content after maximum retries")
                      );
                      return;
                    }

                    retryCount++;
                    setTimeout(() => {
                      if (validateLocation()) {
                        if (!checkContent()) retryCheck();
                      } else {
                        retryCheck();
                      }
                    }, this.retryDelay);
                  };

                  const loadTimeout = setTimeout(() => {
                    reject(new Error("Iframe load timeout"));
                  }, this.loadTimeout);

                  if (validateLocation()) {
                    if (!checkContent()) retryCheck();
                  } else {
                    retryCheck();
                  }

                  this.iframe.addEventListener("load", () => {
                    if (validateLocation()) checkContent();
                  });
                });
              }
            }
        
            document.addEventListener("DOMContentLoaded", () => {
                const delphi = new DelphiEmbed("delphi-frame", "\(token)");
                delphi
                  .initialize()
                  .then(() => console.log("[DelphiEmbed] Initialized successfully"))
                  .catch((error) =>
                    console.error("[DelphiEmbed] Initialization failed:", error)
                  );
            }) 
        """
        
        let userScript = WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: false)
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
    
    class Coordinator: NSObject, WKUIDelegate, WKScriptMessageHandler, WKNavigationDelegate {
        var parent: CustomWebView
        
        init(_ parent: CustomWebView) {
            self.parent = parent
        }
        
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            if message.name == "console" {
                print("WebView console: \(message.body)")
            }
        }
    }
}
#Preview {
    BrendonAIWebView()
}
