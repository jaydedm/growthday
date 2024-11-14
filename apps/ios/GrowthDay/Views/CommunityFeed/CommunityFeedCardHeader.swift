import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedCardHeader: View {
    @Binding var item: CommunityItem
    
    var body: some View {
        HStack(spacing: 16) {
            HStack(spacing: 4) {
                
                AvatarView(
                    name: item.displayName ?? "",
                    imageInput: item.profileImage.map {
                        ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                    },
                    size: 36,
                    showBorder: false
                )
                
                VStack(alignment: .leading){
                    Text(item.displayName ?? "")
                        .typography(.heading6)
                        .foregroundColor(.textSecondary)
                }
                
            }
            
            Spacer()
            
            HStack(spacing: 4) {
                Text(Formatters.howLongAgo(item.createdAt))
                    .transition(.opacity)
                    .typography(.caption)
                    .foregroundColor(.textSecondary)
                CommunityFeedItemOptions(item: $item)                
            }
        }
    }
}

