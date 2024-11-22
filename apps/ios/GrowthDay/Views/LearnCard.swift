import SwiftUI
import AVKit
import Kingfisher

struct LearnCard: View {
    var item: any Searchable
    var index: Int?
    var parentId: String?
    @Environment(MediaPlayerModel.self) private var player

    func handlePress() async {
        await item.action(context: SearchContext(player: player))
        Analytics.track(event: Click(
            id: item.id,
            type: .card,
            index: index,
            parentId: parentId,
            interactionSessionId: item.recommendationId,
            name: item.title
        ))
    }

    var body: some View {
        if let url = item.imageUrl {
            VStack {
                Button(action: { Task { await handlePress() } }) {
                    KFImage(url)
                        .resizable()
                        .placeholder {
                            ProgressView()
                        }
                        .aspectRatio(contentMode: .fill)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                }
            }
            .onFirstAppear {
                Analytics.track(
                    event: ElementVisible(
                        id: item.id,
                        type: .card,
                        index: index,
                        parentId: parentId,
                        name: item.title,
                        interactionSessionId: item.recommendationId
                    )
                )
            }
        }
    }
}
