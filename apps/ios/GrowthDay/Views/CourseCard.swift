import SwiftUI
import AVKit

struct CourseCard: View {
    var mediaItem: MediaItem
    @Environment(MediaPlayerModel.self) private var player
    
    func handlePlay() {
        switch mediaItem.mediaType {
        case .course:
            handleCoursePlay()
        case .replay:
            handleReplayPlay()
        default:
            handleReplayPlay()
        }
    }
    
    func handleCoursePlay() {
        guard let mediaItems = mediaItem.childRelationships?.medias.items else { return }
        
        Task {
            player.addMediaItems(mediaItems: mediaItems)
        }
    }
    
    func handleReplayPlay() {
        withAnimation {
            player.addMediaItem(mediaItem: mediaItem)
        }
    }

    var body: some View {
        VStack {
            if let urlString = mediaItem.images?.items.first?.url, let url = URL(string: urlString) {
                ZStack {
                    Button(action: handlePlay) {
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

#Preview {
    CourseCard(mediaItem: MediaItem(
        id: "testItem01",
        title: "Boundary Setting Masterclass",
        images: ImageResponse(
            items: [
                GDImage(url: "https://d175kkmsn0biey.cloudfront.net/Boundary_setting_812b82148b.png")
            ]
        ),
        playbackContents: PlaybackContentsResponse(
            items: [PlaybackContent()]
        )
    ))
}
