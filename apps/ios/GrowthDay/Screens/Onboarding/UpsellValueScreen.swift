import AVKit
import SwiftUI

struct UpsellValueScreen: View {
    var onComplete: () -> Void
    @State private var currentVideoIndex = 0
    @State private var player: AVPlayer?

    private let videoData:
        [(
            headline: String, title: String, description: String,
            fileName: String
        )] = [
            (
                "The World's #1 Membership for Advanced Personal Growth & Success",
                "World-Class Coaching, Anytime",
                "Get access to world-class strategies from top performers anytime to stay ahead and grow faster!",
                "coaches-onboarding"
            ),
            (
                "",
                "Exclusive Daily Coaching",
                "Fuel your day with insights from the world’s top coaches and build momentum toward your best self.",
                "daily-fire-onboarding"
            ),
            (
                "",
                "Accountability at Your Fingertips",
                "Stay on track with research-backed tools to measure progress and celebrate every win.",
                "to-do-dashboard-onboarding"
            ),
        ]

    var body: some View {
        VStack {
            if !videoData[currentVideoIndex].headline.isEmpty {
                Text(videoData[currentVideoIndex].headline)
                    .typography(.heading2)
                    .foregroundColor(.white)
                    .multilineTextAlignment(.center)
                    .fontWeight(.bold)
            }
            
            Spacer()
            
            Text(videoData[currentVideoIndex].title)
                .foregroundColor(.white)
                .typography(.heading3)
                .multilineTextAlignment(.center)
                .fontWeight(.bold)
                .padding(.bottom, 8)
                .transition(.opacity)
            
            Text(videoData[currentVideoIndex].description)
                .typography(.body)
                .foregroundColor(.white)
                .multilineTextAlignment(.center)
                .padding(.bottom, 16)

            ActionButton(
                text: "Next",
                color: Color(
                    UIColor(hexString: "#FF770E")!),
                syncAction: handleNext
            )
        }
        .padding(.vertical)
        .padding(.horizontal, 16)
        .background {
            Color.black
                .ignoresSafeArea()

            VStack {
                // Full-screen VideoPlayer with disabled controls overlay
                if let player = player {
                    VideoPlayer(player: player)
                        .ignoresSafeArea()
                        .frame(
                            maxWidth: .infinity,
                            maxHeight: .infinity,
                            alignment: .top
                        )
                        .overlay(Color.black.opacity(0.001))
                } else {
                    Text("Video not available")
                        .foregroundColor(.red)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
                Spacer()
            }
            
            VStack {
                Spacer()
                LinearGradient(
                    gradient: Gradient(colors: [
                        .black.opacity(0),
                        .black.opacity(0.5),
                        .black.opacity(0.8),
                        .black,
                    ]),
                    startPoint: .top,
                    endPoint: .bottom
                )
                .frame(height: 400)
            }
        }
        .onChange(
            of: currentVideoIndex,
            initial: true,
            {
                updatePlayer()
            }
        )
        .onAppear {
            updatePlayer()
        }
        .onAppear{
            Analytics.screen(Identifiers.Screens.Onboarding.upsellValuePage)
        }
    }

    private func handleNext() {
        withAnimation {
            if currentVideoIndex < videoData.count - 1 {
                currentVideoIndex += 1
            } else {
                onComplete()
                Analytics.track(
                    event: Click(
                        id: Identifiers.Screens.Onboarding.upsellValueNextButton,
                        type: .button,
                        parentId: Identifiers.Screens.Onboarding.upsellValuePage,
                        name: "Next"
                    )
                )
            }
        }
    }

    private func updatePlayer() {
        guard
            let url = Bundle.main.url(
                forResource: videoData[currentVideoIndex].fileName,
                withExtension: "mp4")
        else {
            print(
                "Video file not found: \(videoData[currentVideoIndex].fileName).mp4"
            )
            player = nil
            return
        }
        player = AVPlayer(url: url)
        player?.play()
    }
}
#Preview {
    UpsellValueScreen(onComplete: {})
}
