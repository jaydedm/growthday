import Foundation
import SwiftUI
import Amplify

struct MessageItemView: View {
    let message: ChatMessage
    
    @State private var displayName: String = "User"
    @State private var profileImageInput: ImageInput? = nil
    
    var body: some View {
        HStack(alignment: .top) {
            AvatarView(
                name: displayName,
                imageInput: profileImageInput,
                size: 36,
                showBorder: false
            )
            
            VStack(alignment: .leading) {
                HStack {
                    Text(displayName)
                        .typography(.heading5)
                    Spacer()
                    VStack (alignment: .trailing){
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
            }
        }
        .onFirstAppear {
            setProfileInfo()
        }
    }
    
    private func setProfileInfo() {
        if let author = message.author {
            self.displayName = author.displayName ?? "User"
            if let profileImage = author.profileImage {
                self.profileImageInput = ImageInput(
                    height: profileImage.height ?? 71,
                    width: profileImage.width ?? 71,
                    URL: profileImage.s3Key
                )
            }
        }
    }
}
