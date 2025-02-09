import SwiftUI
import Amplify
import Kingfisher

struct MeetupCard: View {
    var item: Meetup
    var going: Bool
    @State var isHost: Bool = false
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        NavigationLink(
            destination: MeetupScreen(meetupId: item.id)
                .toolbar(.hidden, for: .tabBar)
        ) {
                HStack {
                    meetupInfo
                    if let url = item.thumbnail?.url {
                        KFImage(URL(string: url))
                            .resizable()
                            .aspectRatio( contentMode: .fill)
                            .frame(width: 100, height: 100)
                            .cornerRadius(8)
                            .clipped()
                    }
                }
                .onFirstAppear {
                    getHost()
                }
                .padding(.vertical, 8)
                .allowsHitTesting(false)

                if isHost {
                    meetupHostBadgeView
                } else if going {
                    meetupRSVPBadgeView
                }
        }
    }

    private func getHost() {
        Task {
            do {
                guard let hostUser = try await item.author else {
                    return
                }
                self.isHost = userProfileViewModel.userProfile?.publicProfileId == hostUser.publicProfileId
            } catch {
                print("Failed to fetch author data: \(error)")
            }
        }
    }

    @ViewBuilder
    private var meetupInfo: some View {
        VStack(alignment: .leading, spacing: 8) {
            if item.visibility == .private {
                HStack {
                    Image(systemName: "shield")
                        .typography(.caption)
                        .foregroundColor(.white)
                    Text("Private")
                        .typography(.body)
                        .foregroundColor(.white)
                }
                .padding(.horizontal, 6)
                .padding(.vertical, 4)
                .background(Color.purple)
                .cornerRadius(4)
            }

            HStack {
                if item.liveState == .live {
                    Text("Live")
                        .typography(.caption)
                        .foregroundStyle(.white)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color.red)
                }

                Text(item.meetupFormattedTime)
                    .typography(.body)
                    .foregroundColor(item.dateTextColor)
            }

            Text(item.title)
                .typography(.heading4)
                .foregroundColor(.textPrimary)
                .multilineTextAlignment(.leading)

            MeetupAuthorAndJoinCount(item: item, foregroundColor: Color.textSecondary)
                .padding(.bottom, 4)
                .padding(.top, 12)
        }
        .foregroundColor(.white)
        .padding(.vertical, 8)
    }

    @ViewBuilder
    private var meetupRSVPBadgeView: some View {
        HStack {
            HStack(spacing: 8) {
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(Color.green)
                    .frame(width: 16, height: 16)
                Text("Going")
                    .foregroundColor(.textPrimary)
                    .typography(.caption)
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
            .background(Capsule().fill(Color.neutral50))
        }
        .padding(.trailing, 4)
        .padding(.bottom, -14)
    }

    @ViewBuilder
    private var meetupHostBadgeView: some View {
        HStack {
            HStack(spacing: 8) {
                Image(systemName: "person.fill")
                    .foregroundColor(.white)
                    .frame(width: 16, height: 16)
                    .background(Circle().fill(Color.dailyFireLightOrange))
                Text("Host")
                    .foregroundColor(.textPrimary)
                    .typography(.caption)
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
            .background(Capsule().fill(Color.neutral50))
        }
        .padding(.trailing, 4)
        .padding(.bottom, -14)
    }
}
