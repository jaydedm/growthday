import Foundation
import SwiftUI
import AVKit

struct FeaturedVideoCard: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(GrowthLoop.self) private var growthLoop
    @Environment(Streaks.self) private var streaks
    @State var featuredVideo: FeaturedVideo
    @State private var duration: Double? = nil
    
    func handlePress() async {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.Dashboard.featuredVideoCard,
                type: .card,
                name: featuredVideo.title
            )
        )
        growthLoop.trackTaskProgress(.featuredVideo, status: .taskStart)
        await featuredVideo.action(context: SearchContext(player: player))
    }
    
    var body: some View {
        if featuredVideo.images == nil || featuredVideo.images?.isEmpty == true { EmptyView() } else {
            HStack(alignment: .center) {
                VStack(alignment: .leading) {
                    Text(featuredVideo.title)
                        .typography(.heading5)
                        .foregroundStyle(.textPrimary)
                    
                    HStack {
                        Image(systemName: "clock")
                            .resizable()
                            .frame(width: 12, height: 12)
                            .foregroundStyle(.textSecondary)
                        
                        if let duration {
                            Text(Formatters.mediaTimeCommittment(from: duration))
                                .typography(.bodySmall)
                                .foregroundStyle(.textSecondary)
                        }
                    }
                    
                    Spacer()
                }
                
                Spacer()
                
                ZStack {
                    AsyncImage(url: featuredVideo.imageUrl) { phase in
                        switch phase {
                        case .success(let image):
                            image.resizable()
                                .aspectRatio(contentMode: .fill)
                        case .empty:
                            ProgressView()
                        case .failure(_):
                            Image(systemName: "photo")
                        @unknown default:
                            EmptyView()
                        }
                    }
                    .frame(width: 116, height: 64)
                    .aspectRatio(16/9, contentMode: .fit)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    
                    Image(systemName: "play.circle.fill")
                        .foregroundStyle(.white)
                }
            }
            .padding(.top)
            .padding(.horizontal)
            .background(
                LinearGradient(
                    gradient: Gradient(colors: [.dashboardCardDark, .dashboardCardLight]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
            .cornerRadius(12)
            .padding(.bottom, 20)
            .onFirstAppear {
                Task {
                    let locator = "https://fast.wistia.com/embed/medias/\(featuredVideo.assets?.items.first?.locator ?? "").m3u8"
                    if let url = URL(string: locator) {
                        let asset = AVAsset(url: url)
                        let _duration = try? await asset.load(.duration).seconds
                        
                        withAnimation {
                            duration = _duration
                        }
                    }
                }
            }
            .onFirstAppear {
                Analytics.track(
                    event: ElementVisible(
                        id: Identifiers.Screens.Dashboard.featuredVideoCard,
                        type: .card,
                        name: featuredVideo.title
                    )
                )
            }
            .locked([.pro, .mastery], for: .featuredVideo)
            .onTapGesture {
                Task {
                    await handlePress()
                }
            }
            .id(DeepLinks.featuredVideo.rawValue)
        }
    }
}
