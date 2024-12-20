import SwiftUI

struct DailyCallPreviewView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        ZStack {
            VStack(spacing: 16) {
                titleView
                participantTile
                HStack {
                    CameraControlsView()
                    MicControlsView()
                }
                Spacer()
            }
            .padding()
        }
        .toolbar {
            Toolbars.basic("Get Started", dismiss: dismiss)
        }
    }

    private var titleView: some View {
        Text("Setup your audio and video before joining")
            .font(.body)
            .foregroundColor(.secondary)
    }

    private var participantTile: some View {
        VStack {
            ZStack {
                if let userProfile = userProfileViewModel.userProfile {
                    AvatarView(
                        name: userProfile.displayName ?? "Guest",
                        imageInput: userProfile.profileImage.map {
                            ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                        },
                        size: 71
                    )
                }
                DailyCameraPreviewView()
                VStack {
                    Spacer()
                }
            }
        }
        .background(Color.secondary.opacity(0.1))
        .cornerRadius(16)
        .overlay(
            RoundedRectangle(cornerRadius: 16)
                .stroke(Color.secondary, lineWidth: 1)
        )
        .aspectRatio(720 / 1280, contentMode: .fit)
    }
}
