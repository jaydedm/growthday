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
        ZStack {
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

            ZStack {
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

                VStack {
                    if !videoData[currentVideoIndex].headline.isEmpty {
                        Text(videoData[currentVideoIndex].headline)
                            .foregroundColor(.white)
                            .font(.title)
                            .multilineTextAlignment(.center)
                            .fontWeight(.bold)
                            .padding(.bottom, 8)
                            .transition(.opacity)

                    }
                    Spacer()
                    Text(videoData[currentVideoIndex].title)
                        .foregroundColor(.white)
                        .font(.title3)
                        .multilineTextAlignment(.center)
                        .fontWeight(.bold)
                        .padding(.bottom, 8)
                        .transition(.opacity)
                    Text(videoData[currentVideoIndex].description)
                        .foregroundColor(.white)
                        .font(.body)
                        .multilineTextAlignment(.center)
                        .padding(.bottom, 16)
                        .transition(.opacity)

                    ActionButton(
                        text: "Next",
                        color: Color(
                            UIColor(hexString: "#FF770E")!),
                        syncAction: handleNext
                    )
                }
                .padding(.horizontal, 16)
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
    }

    private func handleNext() {
        withAnimation {
            if currentVideoIndex < videoData.count - 1 {
                currentVideoIndex += 1
            } else {
                onComplete()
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
