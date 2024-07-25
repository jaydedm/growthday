import SwiftUI

struct RichTextReaderView: View {
    @State private var attributedString: AttributedString = AttributedString("")
    private let html: String

    init(_ html: String) {
        self.html = html
    }

    var body: some View {
        Text(attributedString)
            .task {
                attributedString = await convertHTMLToAttributedString(html: html)
            }
            .onChange(of: html) { newValue in
                Task {
                    attributedString = await convertHTMLToAttributedString(html: newValue)
                }
            }
    }

    private func convertHTMLToAttributedString(html: String) async -> AttributedString {
        await Task.detached(priority: .userInitiated) {
            guard let nsAttributedString = try? NSAttributedString(
                data: """
                <!doctype html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style type="text/css">
                        body {
                            font: -apple-system-body;
                            font-size: 14px;
                        }
                        h1, h2, h3, h4, h5, h6 {
                            font-weight: normal;
                        }
                    </style>
                </head>
                <body>
                    \(html)
                </body>
                </html>
                """.data(using: .utf8)!,
                options: [
                    .documentType: NSAttributedString.DocumentType.html,
                    .characterEncoding: String.Encoding.utf8.rawValue,
                ],
                documentAttributes: nil
            ) else {
                return AttributedString(html)
            }

            let mutableAttributedString = NSMutableAttributedString(attributedString: nsAttributedString)

            // Define a dynamic color for text
            let dynamicTextColor = UIColor { traitCollection in
                return traitCollection.userInterfaceStyle == .dark ? UIColor.white : UIColor.black
            }

            mutableAttributedString.enumerateAttributes(in: NSRange(location: 0, length: mutableAttributedString.length), options: []) { attributes, range, _ in
                if attributes[.link] != nil {
                    mutableAttributedString.addAttribute(.foregroundColor, value: UIColor.link, range: range)
                } else {
                    mutableAttributedString.addAttribute(.foregroundColor, value: dynamicTextColor, range: range)
                }
            }

            return AttributedString(mutableAttributedString)
        }.value
    }
}
