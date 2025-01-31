import SwiftUI

struct RichTextReaderView: View {
    @Binding var htmlString: String
    @State private var richText: AttributedString = ""
    @State private var foregroundColor: UIColor
    @State private var linkColor: UIColor

    init(_ htmlString: Binding<String>, foregroundColor: UIColor? = nil, linkColor: UIColor? = nil) {
        self._htmlString = htmlString
        self.richText = ""
        self.foregroundColor = foregroundColor ?? .textPrimary
        self.linkColor = linkColor ?? UIColor.link
    }

    var body: some View {
        Text(richText)
            .lineSpacing(3)
            .task { updateRichText() }
            .onChange(of: htmlString) { updateRichText() }
    }

    private func updateRichText() {
        Task {
            richText = await AttributedString.decode(from: htmlString, foregroundColor: foregroundColor, linkColor: linkColor)
        }
    }
}
