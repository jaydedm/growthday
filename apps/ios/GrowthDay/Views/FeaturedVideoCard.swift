import Foundation
import SwiftUI

struct FeaturedVideoCard: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var featuredVideo: FeaturedVideo
    
    func handlePress() async {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.Dashboard.featuredVideoCard,
                type: .card,
                name: featuredVideo.title
            )
        )
        await featuredVideo.action(context: SearchContext(player: player))
    }
    
    var body: some View {
        if featuredVideo.images == nil || featuredVideo.images?.isEmpty == true { EmptyView() } else {
            HStack(spacing: 12) {HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(featuredVideo.title)
                        .typography(.heading5)
                    
                    Spacer()
                }
                
                Spacer()
                
                AsyncImage(url: featuredVideo.imageUrl) { phase in
                    switch phase {
                    case .success(let image):
                        image.resizable()
                            .aspectRatio(contentMode: .fill)
                    case .empty:
                        ProgressView()
                    case .failure(_):
                        Image(systemName: "photo") // Placeholder for failed loads
                    @unknown default:
                        EmptyView()
                    }
                }
                .frame(maxHeight: 70)
                .aspectRatio(16/9, contentMode: .fit)
                .clipShape(RoundedRectangle(cornerRadius: 8))
            }
            .padding()
            .background(
                LinearGradient(
                    gradient: Gradient(colors: [.neutral200, .neutral50]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
            .cornerRadius(12)
            .shadow(color: Color.black.opacity(0.1), radius: 5, x: 0, y: 2)
            .onAppear {
                Analytics.track(
                    event: ElementVisible(
                        id: Identifiers.Screens.Dashboard.featuredVideoCard,
                        type: .card,
                        name: featuredVideo.title
                    )
                )
            }
            .onTapGesture {
                Task {
                    await handlePress()
                }
            }
            }
        }
    }
}
