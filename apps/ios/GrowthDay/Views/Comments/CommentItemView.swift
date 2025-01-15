import Foundation
import SwiftUI
import Amplify

struct CommentItemView: View {
    let comment: CommentItem
    var showImagePicker = false
    var openReplyInSheet = false

    @State private var displayName: String = "Growthday User"
    @State private var profileImageInput: ImageInput? = nil
    @State private var userId: String? = nil
    @State private var badges: UserProfileBadges?
    @State private var selectedComment: CommentItem? = nil
    @Environment(CommentListViewModel.self) private var model
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        HStack(alignment: .top) {
            avatarSection
            commentContentSection
        }
        .contentShape(Rectangle())
        .onTapGesture { dismissKeyboard() }
        .onFirstAppear { setProfileInfo() }
    }

    @ViewBuilder
    private var avatarSection: some View {
        AvatarView(
            name: displayName,
            imageInput: profileImageInput,
            size: 36,
            showBorder: false
        )
        .contentShape(Circle())
        .onTapGesture {
            if let userId {
                openUserProfile(userId: userId)
            } else {
                print("User ID is not available.")
        }
    }

    }

    @ViewBuilder
    private var commentContentSection: some View {
        VStack(alignment: .leading) {
            headerSection
            commentTextSection
            VStack(alignment: .leading){
                imageGallerySection
                actionButtonsSection
            }
            .padding(.bottom, 20)
        }
    }

    @ViewBuilder
    private var headerSection: some View {
        HStack(alignment: .lastTextBaseline) {
            Text(displayName)
                .typography(.subHeading1)
                
            if badges?.growthday == true {
                TeamBadgeView()
            }
            
            if badges?.ultra == true {
                UtlraBadgeView()
            }
            
            if badges?.chpc == true {
                CHPCBadgeView()
            }
            Spacer()
        }
    }

    @ViewBuilder
    private var commentTextSection: some View {
        RichTextReaderView(Binding(
            get: { comment.content },
            set: { _ in }
        ))
    }

    @ViewBuilder
    private var imageGallerySection: some View {
        if let images = comment.images {
            ForEach(images.compactMap { $0 }.map { ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "", cdnId: $0.cdnId) }) { imageInput in
                let aspectRatio = CGFloat(imageInput.width ?? 1) / CGFloat(imageInput.height ?? 1)
                let itemHeight = 150 / aspectRatio
                ImageViewer(
                    imageInput: imageInput,
                    height: itemHeight,
                    width: 150,
                    enableFullScreen: true,
                    showDeleteIcon: false,
                    onDelete: {val in model.deleteImage(comment)}
                )
                .contentShape(Rectangle())
                .padding(.bottom, 8)
            }
        }
    }

    @ViewBuilder
    private var actionButtonsSection: some View {
        HStack(spacing: 16) {
            CommentLikeView(comment: comment)
                .contentShape(Rectangle())
                .buttonStyle(PlainButtonStyle())

            if model.parentType != .comment {
                replyButton
            }

            Text("• \(Formatters.howLongAgo(comment.createdAt))")
                .typography(.caption)
                .foregroundStyle(.textSecondary)
        }
    }

    @ViewBuilder
    private var replyButton: some View {
        ZStack {
            if openReplyInSheet {
                VStack{}
                    .sheet(isPresented:Binding(
                        get: { selectedComment != nil },
                        set: { _ in
                            selectedComment = nil
                            model.isCommentSelectedForReply = false
                        }
                    ) ){
                        VStack{
                            HStack{
                                Spacer()
                                Text("Comment Reply")
                                    .typography(.heading6)
                                Spacer()
                            }
                            .padding(.bottom, 8)
                            CommentReplyScreen(
                                parentId: selectedComment?.id ?? comment.id,
                                threadId: model.threadId,
                                parentType: .comment,
                                showImagePicker: showImagePicker,
                                parentComment: comment
                            )
                        }
                        .padding(.vertical)
                        .presentationDragIndicator(.visible)
                    }
            }else{
                NavigationLink(
                    destination: CommentReplyScreen(
                        parentId: selectedComment?.id ?? comment.id,
                        threadId: model.threadId,
                        parentType: .comment,
                        showImagePicker: showImagePicker,
                        parentComment: comment

                    ),
                    isActive: Binding(
                        get: { selectedComment != nil },
                        set: { _ in
                            selectedComment = nil
                            model.isCommentSelectedForReply = false
                        }
                    )
                ) {}.opacity(0)
            }
            Button(action: {
                selectedComment = comment
                model.isCommentSelectedForReply = true
            }) {
            Text(replyText(for: comment.commentsCount))
                .typography(.captionSemibold)
                .foregroundStyle(.textSecondary)
                .frame(minWidth: 60)
        }
            .buttonStyle(PlainButtonStyle())
        }
    }

    private func replyText(for count: Int?) -> String {
        let commentsCount = count ?? 0
        switch commentsCount {
        case 0: return "Reply"
        case 1: return "1 Reply"
        default: return "\(commentsCount) Replies"
        }
    }

    private func setProfileInfo() {
        Task {
            if let author = comment.author, let _displayName = author.displayName {
                DispatchQueue.main.async {
                    self.displayName = _displayName
                    self.userId = author.publicProfileId
                    self.badges = author.badges
                }

                if let profileImage = author.profileImage {
                    self.profileImageInput = ImageInput(
                        height: profileImage.height ?? 71,
                        width: profileImage.width ?? 71,
                        URL: profileImage.url ?? ""
                    )
                }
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
