import SwiftUI
import Kingfisher

struct JournalImagePrompt: View {
    var label: String
    var imageUrl: String
    
    var body: some View {
        VStack {
            RichTextReaderView(
                Binding(get: { label }, set: { _ in }),
                foregroundColor: .white
            )
                .lineLimit(10)
                .truncationMode(.tail)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 24)
        }
        .frame(height: 124)
        .frame(maxWidth: .infinity)
        .background {
            KFImage(URL(string: imageUrl))
                .resizable()
                .placeholder { ProgressView() }
                .aspectRatio(contentMode: .fill)
        }
        .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}
