import SwiftUI

extension AttributedString {
    static func decode(from html: String, foregroundStyle: UIColor) async -> AttributedString {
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
            
            mutableAttributedString.enumerateAttributes(in: NSRange(location: 0, length: mutableAttributedString.length), options: []) { attributes, range, _ in
                if attributes[.link] != nil, foregroundStyle == nil {
                    mutableAttributedString.addAttribute(.foregroundColor, value: UIColor.link, range: range)
                } else {
                    mutableAttributedString.addAttribute(.foregroundColor, value: foregroundStyle, range: range)
                }
            }
            
            return AttributedString(mutableAttributedString)
        }.value
    }
}
