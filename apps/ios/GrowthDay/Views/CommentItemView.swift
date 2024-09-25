import Foundation
import SwiftUI
import Amplify

struct CommentItemView: View {
    let comment: Comment
    
    // Local state for display name and profile image
    @State private var displayName: String = "Growthday User"
    @State private var profileImageInput: ImageInput? = nil
    @State private var userId: String? = nil
    
    var body: some View {
        let commentAge = Formatters.howLongAgo(comment.createdAt)
        
        HStack(alignment: .top) {
            AvatarView(
                name: displayName,
                imageInput: profileImageInput,
                size: 36,
                showBorder: false
            ).onTapGesture {
                if let userId {
                    openUserProfile(userId: userId)
                }
            }
            
            VStack(alignment: .leading) {
                HStack(alignment: .lastTextBaseline) {
                    Text(displayName)
                        .typography(.subHeading1)
                    
                    Text(commentAge)
                        .typography(.caption)
                        .foregroundStyle(.textSecondary)
                    
                    Spacer()
                    
                    // Edit/Delete buttons placeholder
                }
                .padding(.bottom, 2)
                
                RichTextReaderView(Binding(
                    get: { comment.content },
                    set: { _ in }
                ))
                
                HStack {
                    Button("Like") {
                        print("like")
                    }
                    .buttonStyle(.inline)
                    .foregroundColor(.textSecondary)
                    Spacer()
                }
            }
        }
        .onFirstAppear {
            setProfileInfo()
        }
    }
    
    /// Fetches and sets the profile info (display name & image) for the comment author
    private func setProfileInfo() {
        Task {
            if let author = try? await comment.author, let _displayName = author.displayName {
                DispatchQueue.main.async {
                    self.displayName = _displayName
                    self.userId = author.owner
                }
                
                if let profileImage = author.profileImage{
                    self.profileImageInput = ImageInput(
                        height: profileImage.height ?? 71,
                        width: profileImage.width ?? 71,
                        URL: profileImage.s3Key
                    )
                }
                
            }
            
        }
    }
    
    private func openUserProfile(userId: String) {
        if let url = URL(string: "\(ShareUrls.app_scheme_url)profile/\(userId)") {
               if UIApplication.shared.canOpenURL(url) {
                   UIApplication.shared.open(url, options: [:], completionHandler: nil)
               } else {
                   print("Invalid or unsupported URL")
               }
           }
       }
}
