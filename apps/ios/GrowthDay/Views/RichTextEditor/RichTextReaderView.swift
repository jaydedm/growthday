import SwiftUI

struct RichTextReaderView: View {
    @Binding var htmlString: String
    @State private var richText: AttributedString = ""
    @State private var foregroundStyle: UIColor
    
    init(_ htmlString: Binding<String>, foregroundStyle: UIColor? = nil) {
        self._htmlString = htmlString
        self.richText = ""
        self.foregroundStyle = foregroundStyle ?? .textPrimary
    }

    var body: some View {
        Text(richText)
            .task { updateRichText() }
            .onChange(of: htmlString) { updateRichText() }
    }
    
    private func updateRichText() {
        Task {
            richText = await AttributedString.decode(from: htmlString, foregroundStyle: foregroundStyle)
        }
    }
}
