import SwiftUI
import AVKit

struct SearchCard: View {
    var item: any Searchable
    var homeNavigation: HomeNavigation?
    @Environment(MediaPlayerModel.self) private var player

    func handlePress() async {
        let context = SearchContext(
            player: player,
            homeNavigation: homeNavigation
        )
        
        await item.action(context: context)
    }
    
    var body: some View {
        if item.imageUrl == nil { EmptyView() }
        
        HStack {
            if let url = item.imageUrl {
                Button(action: { Task { await handlePress() } }) {
                ZStack {
                    AsyncImage(url: url) { phase in
                           switch phase {
                           case .success(let image):
                               image.resizable()
                                   .aspectRatio(contentMode: .fill)
                           case .empty:
                               ProgressView()
                           default:
                               EmptyView()
                           }
                       }
                       .frame(width: 160, height: 90)
                       .clipShape(RoundedRectangle(cornerRadius: 8))
                    }

                    Text(item.title)
                        .typography(.heading6)
            }.buttonStyle(PlainButtonStyle())
                }
            }
    }
}
