import SwiftUI
import Amplify
import Kingfisher

struct MeetupAuthorAndJoinCount: View {
    var item: Meetup
    var showHostLabel =  false
    var avatarSize: CGFloat = 24
    var foregroundColor: Color = .textPrimary
    @State private var authorProfile: UserProfile? = nil
    
    var body: some View {
        VStack {
            HStack(spacing: 16) {
                if let authorProfile {
                    HStack(spacing: 4) {
                        
                        AvatarView(
                            name: authorProfile.displayName ?? "",
                            imageInput: authorProfile.profileImage.map {
                                ImageInput(height: $0.height, width: $0.width, URL: $0.url)
                            },
                            size: avatarSize,
                            showBorder: false
                        )
                        
                        VStack(alignment: .leading){
                            if showHostLabel {
                                Text("Hosted by")
                                    .typography(.body)
                                    .foregroundColor(.textSecondary)
                            }
                            Text(authorProfile.displayName ?? "")
                                .typography(.body)
                                .foregroundColor(foregroundColor)
                        }
                        
                    }
                }
                Spacer()
                
                HStack(spacing: 4) {
                    if let rsvpCount = item.rsvpCount, rsvpCount > 0 {
                        Text("\(rsvpCount.formatted()) going")
                            .transition(.opacity)
                            .typography(.body)
                            .foregroundColor(foregroundColor)
                    }
                }
                .padding(.trailing, ((item.thumbnail?.url.isEmpty) != nil) ? 0: 8)
            }.onFirstAppear{
                Task {
                    await getAuthorData()
                }
            }
        }
    }
    
   
    @MainActor
    func getAuthorData() async {
        do {
            guard let hostUser = try await item.author else {
                return
            }
            authorProfile = hostUser
        } catch {
            print("Failed to fetch author data: \(error)")
        }
    }
}
