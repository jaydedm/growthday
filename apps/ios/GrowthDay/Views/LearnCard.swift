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
        VStack {
            if let url = item.imageUrl {
                Button(action: { Task { await handlePress() } }) {
                    KFImage(url)
                        .resizable()
                        .placeholder {
                            ProgressView()
                        }
                        .aspectRatio(contentMode: .fit)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                }
            }
        }
    }
}
