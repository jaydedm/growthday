import SwiftUI
import WebKit

struct HTMLTextView: UIViewRepresentable {
    @Binding var htmlString: String
    @State private var contentHeight: CGFloat = .zero
    let webView: WKWebView
    private var foregroundColor: UIColor
    private var linkColor: UIColor
    
    init(_ htmlString: Binding<String>, foregroundColor: UIColor? = nil, linkColor: UIColor? = nil) {
        webView = WKWebView(frame: .zero)
        self._htmlString = htmlString
        self.foregroundColor = foregroundColor ?? UIColor.label
        self.linkColor = linkColor ?? UIColor.link
    }
    
    func makeUIView(context: Context) -> WKWebView {
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        return webView
    }
    
    func updateUIView(_ uiView: WKWebView, context: Context) {
        let styledHTMLString = """
        <html>
        <head>
        <style>
            body {
                font-family: 'Inter-Regular', -apple-system, BlinkMacSystemFont;
                font: -apple-system-body;
                font-size: 24px;
                color: \(foregroundColor.toHexString());
            }
            a {
                color: \(linkColor.toHexString());
            }
            h1 {
                font-size: 32px;
                font-weight: bold;
                margin-bottom: 16px;
            }
            h2 {
                font-size: 28px;
                font-weight: bold;
                margin-bottom: 14px;
            }
            h3 {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 12px;
            }
            h4 {
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 10px;
            }
            h5 {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 8px;
            }
            h6 {
                font-size: 16px;
                font-weight: bold;
                margin-bottom: 6px;
            }
        </style>
        </head>
        <body>
        \(htmlString)
        </body>
        </html>
        """
        
        webView.loadHTMLString(styledHTMLString, baseURL: URL(string:"https://app.growthday.com/"))
    }
    
    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }
    
    class Coordinator: NSObject, WKNavigationDelegate {
        var parent: HTMLTextView
        
        init(_ parent: HTMLTextView) {
            self.parent = parent
        }
        
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            webView.evaluateJavaScript("document.body.scrollHeight") { [weak webView] result, error in
                if let height = result as? CGFloat {
                    DispatchQueue.main.async {
                        webView?.frame.size.height = height
                    }
                }
            }
        }
    }
}

extension UIColor {
    func toHexString() -> String {
        var red: CGFloat = 0
        var green: CGFloat = 0
        var blue: CGFloat = 0
        var alpha: CGFloat = 0
        
        self.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        
        let rgb = (Int(red * 255) << 16) | (Int(green * 255) << 8) | Int(blue * 255)
        return String(format: "#%06x", rgb)
    }
}

struct ContentView: View {
    @State private var sampleHTML = "<p>💥 NEW - Search + Brendon AI  💥 \n💥 NEW - Teams Introduction 💥 </p>\n<hr>\n<p>Drew Bridewell is a CHPC and Head of Product and Design at GrowthDay. Join him LIVE to learn how to get the most out of the GrowthDay App and unlock all of the benefits of your GrowthDay Membership!</p>\n<p>In this group you&#39;ll have the opportunity to:</p>\n<ul>\n<li>Gain helpful app and high performance tips that you can immediately put to practice.</li>\n<li>Meet other strivers, journal, take notes, and live chat with our community!</li>\n<li>Be first-to-hear about our upcoming GrowthDay product updates.</li>\n<li>Be given a growth assignment and encouraged to take action.</li>\n<li>Learn how to tap into your Growth Loop to level up your performance heading into this fall and winter!</li>\n</ul>\n<p>If you’re excited or curious about how to reach your highest potential using the resources you have at hand, then let’s go! LIVE every Thursday!</p>\n"
    
    var body: some View {
        HTMLTextView($sampleHTML)
    }
}

#Preview {
    ContentView()
}
