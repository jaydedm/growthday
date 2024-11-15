import SwiftUI
import AVKit
import Kingfisher

struct LearnCard: View {
    var item: any Searchable
    @Environment(MediaPlayerModel.self) private var player

    func handlePress() async {
        await item.action(context: SearchContext(player: player))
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
        }
    }
}
