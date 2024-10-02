import SwiftUI
import Amplify
import Kingfisher

struct MeetupCard: View {
    var item: Meetup
    
    var body: some View {
        ZStack {
            HStack {
                meetupInfo
                
                if let url = item.images?.first??.url {
                    KFImage(URL(string: url))
                        .resizable()
                        .aspectRatio( contentMode: .fill)
                        .frame(width: 100, height: 100)
                        .cornerRadius(8)
                        .clipped()
                }
                
            }
            .padding(.vertical, 8)
            .allowsHitTesting(false)
            NavigationLink(value: CommunityStackNavigationPath.meetupDetail(meetupId: item.slugId)){
                EmptyView()
            }
            .opacity(0)
        }
        
    }
    
   
    @ViewBuilder
    private var meetupInfo: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(item.meetupFormattedTime)
                .typography(.body)
                .foregroundColor(item.dateTextColor)
            
            Text(item.title)
                .typography(.heading4)
                .foregroundColor(.textPrimary)
            
            MeetupAuthorAndJoinCount(item: item, foregroundColor: Color.textSecondary)
                .padding(.bottom, 4)
                .padding(.top, 12)
            
        }
        .foregroundColor(.white)
        .padding(.vertical, 8)
    }
}
