import SwiftUI
import AVKit

struct LearnCard: View {
    var item: any Searchable
    @Environment(MediaPlayerModel.self) private var player
    
    func handlePress() async {
        await item.action(context: SearchContext(player: player))
    }

    var body: some View {
        VStack {
            if let url = item.imageUrl {
                ZStack {
                    Button(action: { Task { await handlePress() } }) {
                        AsyncImage(url: url) { phase in
                            switch phase {
                            case .success(let image):
                                image.resizable()
                                    .aspectRatio(contentMode: .fill)
                            case .empty:
                                ProgressView()
                            case .failure(_):
                                EmptyView()
                            @unknown default:
                                EmptyView()
                            }
                        }
                        .frame(width: 286, height: 161)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                    }
                }
            }
        }
    }
}
