import Foundation
import SwiftUI
import Amplify

struct MessageItemView: View {
    let message: ChatMessage

    @State private var displayName: String = "User"
    @State private var userId: String? = nil
    @State private var profileImageInput: ImageInput? = nil
    @State private var badges: UserProfileBadges?

    var body: some View {
        HStack(alignment: .top) {
            AvatarView(
                name: displayName,
                imageInput: profileImageInput,
                size: 36,
                showBorder: false
            )
            .onTapGesture {
                if let userId {
                    openUserProfile(userId: userId)
                } else {
                    print("User ID is not available.")
                }
            }

            VStack(alignment: .leading) {
                HStack(alignment: .center) {
                  MessageNameAndBadgeView(displayName: displayName, badges: badges)

                    Spacer()

                    VStack(alignment: .trailing) {
                        if let createdAt = message.createdAt {
                            Text(Formatters.howLongAgo(createdAt))
                                .typography(.caption)
                                .foregroundColor(.textSecondary)
                        }
                        if message.pinnedState == .pinned {
                            Image("pin")
                                .renderingMode(.template)
                                .resizable()
                                .frame(width: 16, height: 16)
                        }
                    }
                }
                .padding(.bottom, 2)

                RichTextReaderView(.constant(message.content))
                    .typography(.body)
                    .offset(y: -8)
            }
        }
        .onFirstAppear {
            setProfileInfo()
        }
    }

    private func setProfileInfo() {
        if let author = message.author {
            self.displayName = author.displayName ?? "User"
            self.badges = author.badges

            if let profileImage = author.profileImage {
                self.profileImageInput = ImageInput(
                    height: profileImage.height ?? 71,
                    width: profileImage.width ?? 71,
                    URL: profileImage.url ?? ""
                )
            }
        }
    }

    private func openUserProfile(userId: String) {
        if let url = URL(string: "\(ShareUrls.app_scheme_url)profile/\(userId)"), UIApplication.shared.canOpenURL(url) {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
        } else {
            print("Invalid or unsupported URL")
        }
    }
}

struct MessageNameAndBadgeView: View {
    let displayName: String
    let badges: UserProfileBadges?

    var body: some View {
        let badgeViews = generateBadgeViews()

        if badgeViews.count == 1 {
            // Single badge inline with the name
            HStack {
                Text(displayName)
                    .typography(.subHeading1)
                badgeViews.first!
            }
        } else if badgeViews.count > 1 {
            // Multiple badges below the name
            VStack(alignment: .leading, spacing: 4) {
                Text(displayName)
                    .typography(.subHeading1)
                HStack(spacing: 8) {
                    ForEach(0..<badgeViews.count, id: \.self) { index in
                        badgeViews[index]
                    }
                }
            }
        } else {
            // No badges, just the name
            Text(displayName)
                .typography(.subHeading1)
        }
    }

    private func generateBadgeViews() -> [AnyView] {
        var badgesArray: [AnyView] = []

        if badges?.ultra == true {
            badgesArray.append(AnyView(UtlraBadgeView()))
        }
        if badges?.chpc == true {
            badgesArray.append(AnyView(CHPCBadgeView()))
        }
        if badges?.growthday == true {
            badgesArray.append(AnyView(TeamBadgeView()))
        }

        return badgesArray
    }
}
