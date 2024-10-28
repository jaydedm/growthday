import Foundation
import SwiftUI
import Amplify

struct CommentListView: View {
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    @State private var commentModel = CommentList()
    @State private var commentText = ""
    var entityId: String
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    
    var body: some View {
        VStack(spacing: 0) {
            /// Scrolling Comment list
            ScrollViewReader { proxy in
                List {
                    ForEach(commentModel.list, id: \.id) { comment in
                        CommentItemView(comment: comment)
                            .listRowSeparator(.hidden)
                            .id(comment.id)
                            .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 8, trailing: 0))

                    }
                }
                .listStyle(.plain)
                .task {
                    await commentModel.getCommentList(parentId: entityId)
                    commentModel.subscribeToCommentCreateEvents(parentId: entityId)
                    scrollToBottom(proxy: proxy)
                }
                .onChange(of: commentModel.list.count) { _ in scrollToBottom(proxy: proxy) }
                .contentMargins(16, for: .scrollContent)
                .scrollIndicators(.hidden)
            }
            
            /// New Comment Section
            CommentInput()
        }
    }
    
    @ViewBuilder
    func CommentInput() -> some View {
        Divider()
        HStack {
            if let userProfile = userProfileViewModel.userProfile {
                AvatarView(
                    name: userProfile.displayName ?? "",
                    imageInput: userProfile.profileImage.map {
                        ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                    },
                    size: 26,
                    showBorder: false
                ).padding(.trailing, 8)
                
            }
            
            HStack {
                if let focusedField = focusedField {
                    TextField("Add a comment...", text: $commentText)
                        .focused(focusedField, equals: .comments)
                } else {
                    TextField("Add a comment...", text: $commentText)
                }
            }
            .padding([.top, .bottom], 10)
            .padding([.leading, .trailing], 12)
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(.neutral100)
                    .strokeBorder()
                    .foregroundStyle(focusedField?.wrappedValue == .comments ? .accent : .neutral200)
            )
            
            Button(action: {
                withAnimation(.snappy) {
                    commentModel.create(content: commentText, parentId: entityId)
                    commentText = ""
                    focusedField?.wrappedValue = .none
                }
            }) {
                Image(systemName: "paperplane.fill")
                    .frame(width: 32, height: 32)
            }
        }
        .padding([.leading, .trailing], 16)
        .frame(height: 93)
        .background(.background)
    }
    
    func scrollToBottom(proxy: ScrollViewProxy) {
        withAnimation(.snappy) {
            if let lastComment = commentModel.list.last {
                proxy.scrollTo(lastComment.id, anchor: .bottom)
            }
        }
    }
}
