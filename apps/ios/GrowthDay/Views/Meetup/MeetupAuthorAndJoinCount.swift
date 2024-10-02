import SwiftUI
import Amplify
import Kingfisher

struct MeetupAuthorAndJoinCount: View {
    var item: Meetup
    var showHostLabel =  false
    var avatarSize: CGFloat = 24
    var foregroundColor: Color = .textPrimary
    @State private var animatedRSVPCount: Int? = nil
    @State private var authorProfile: UserProfile? = nil
    
    var body: some View {
        VStack {
            HStack(spacing: 16) {
                if let authorProfile {
                    HStack(spacing: 4) {
                        
                        AvatarView(
                            name: authorProfile.displayName ?? "",
                            imageInput: authorProfile.profileImage.map {
                                ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key)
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
                    if let rsvpCount = animatedRSVPCount, rsvpCount > 0 {
                        Text("\(rsvpCount.formatted()) going")
                            .transition(.opacity)
                            .typography(.body)
                            .foregroundColor(foregroundColor)
                    }
                }
                .padding(.trailing, ((item.images?.first??.url.isEmpty) != nil) ? 0: 8)
            }.onFirstAppear{
                Task {
                    await getSocialProofData()
                    await getAuthorData()
                }
            }
        }
    }
    
    @MainActor
    func getSocialProofData() async {
        let data = await GrowthDayAPI.query(request: GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: item.id)))
        
        if let rsvpCount = data??.rsvpCount {
            withAnimation(.easeInOut(duration: 0.5)) {
                animatedRSVPCount = rsvpCount
            }
        }

    }
    @MainActor
    func getAuthorData() async {
        guard let publicProfileId = item.authorPublicProfileId else {
            return
        }
        if let result = await GrowthDayAPI.query(request: .getUserProfileByPublicProfileId(publicProfileId: publicProfileId)){
            authorProfile = result.items.first
        }
        
    }
}
