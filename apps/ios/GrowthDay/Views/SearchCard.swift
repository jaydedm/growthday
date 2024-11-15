import SwiftUI
import AVKit
import Kingfisher

struct SearchCard: View {
    var item: any Searchable
    var onTap: (() -> Void)?
    @Environment(MediaPlayerModel.self) private var player
    
    func handlePress() async {
        let context = SearchContext(
            player: player
        )

        await item.action(context: context)
        onTap?()
    }

    var body: some View {
        if item.imageUrl == nil { EmptyView() }

        HStack {
            if let url = item.imageUrl {
                if item.entityType == .challenge {
                    NavigationLink(destination: ChallengeScreen(challengeId: item.id)) {
                        cardContent(url: url, title: item.title)
                            .foregroundColor(.textPrimary)
                    }
                } else {
                    Button(action: { Task { await handlePress() } }) {
                        cardContent(url: url, title: item.title)
                    }
                    .buttonStyle(PlainButtonStyle())
                }
            }
        }
    }
    
    @ViewBuilder
    private func cardContent(url: URL, title: String) -> some View {
        ZStack {
            KFImage(url)
                .resizable()
                .placeholder {
                    ProgressView()
                }
                .aspectRatio(contentMode: .fill)
                .frame(width: 160, height: 90)
                .clipShape(RoundedRectangle(cornerRadius: 8))
        }
        
        Text(title)
            .typography(.heading6)
    }
}
