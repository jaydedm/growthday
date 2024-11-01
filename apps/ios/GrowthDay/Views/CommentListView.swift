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
                .onChange(of: commentModel.list.count) { scrollToBottom(proxy: proxy) }
                .contentMargins(16, for: .scrollContent)
                .scrollIndicators(.hidden)
            }
            
            /// New Comment Section
            CommentInput()
                .toolbar {
                    ToolbarItemGroup(placement: .keyboard) {
                        CommentInput()
                    }
                }
        }
    }
    @ViewBuilder
        func CommentTextInput() -> some View {
            ZStack(alignment: .topLeading) {
                if let focusedField = focusedField {
                    TextEditor(text: $commentText)
                        .typography(.body)
                        .focused(focusedField, equals: .comments)
                        .frame(height: 40)
                }else{
                    TextField("Add a comment...", text: $commentText)
                }
                if !(focusedField?.wrappedValue == .comments) && $commentText.wrappedValue.isEmpty {
                    Text("Add a comment...")
                        .typography(.body)
                        .padding(.leading, 4)
                        .padding(.top, 8)
                }
            }
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(Color.gray.opacity(0.2))
            )
            .padding(.horizontal, 4)
            .overlay(
                RoundedRectangle(cornerRadius: 10)
                    .stroke(focusedField?.wrappedValue == .comments ? Color.blue : Color.clear, lineWidth: 1)
            )
            .cornerRadius(10)
            
        }
    
    @ViewBuilder
    func CommentInput() -> some View {
        VStack {
                HStack {
                    if let userProfile = userProfileViewModel.userProfile {
                        AvatarView(
                            name: userProfile.displayName ?? "",
                            imageInput: userProfile.profileImage.map {
                                ImageInput(height: $0.height, width: $0.width, URL: $0.url)
                            },
                            size: 26,
                            showBorder: false
                        )
                        .padding(.leading, 16)
                        .padding(.trailing, 12)
                        
                        Spacer()
                    }
                    
                    CommentTextInput()
                    
                    Button(action: {
                        withAnimation(.snappy) {
                            commentModel.create(content: commentText, parentId: entityId)
                            commentText = ""
                            focusedField?.wrappedValue = .none
                        }
                    }) {
                        Image(systemName: "paperplane.fill")
                            .resizable()
                            .frame(width: 24, height: 24)
                    }
                    .disabled(commentText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    .padding(.leading, 6)
                    .padding(.trailing, 8)
                }
                .frame(width: UIScreen.main.bounds.width)
                .padding([.top, .bottom], 12)
        }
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
