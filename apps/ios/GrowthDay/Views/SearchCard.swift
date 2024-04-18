import SwiftUI
import AVKit

struct SearchCard: View {
    var searchItem: MediaItem
    @Environment(HomeNavigation.self) private var homeNavigation
    @Environment(MediaPlayerModel.self) private var player
    
    func handlePlay() {
        homeNavigation.goBack()
        switch searchItem.mediaType {
        case .course:
            handleCoursePlay()
        case .replay:
            handleReplayPlay()
        default:
            handleReplayPlay()
        }
    }
    
    func handleCoursePlay() {
        guard let mediaItems = searchItem.childRelationships?.medias.items else { return }
        
        Task {
            player.addMediaItems(mediaItems: mediaItems)
        }
    }
    
    func handleReplayPlay() {
        withAnimation {
            player.addMediaItem(mediaItem: searchItem)
        }
    }
    
    var body: some View {
        if searchItem.images!.items.isEmpty { EmptyView() }
        
        HStack {
            if let urlString = searchItem.images?.items.first?.url, let url = URL(string: urlString) {
            Button(action: handlePlay) {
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

                    Text(searchItem.title)
                        .typography(.heading6)
            }.buttonStyle(PlainButtonStyle())
                }
            }
    }
}
