import Foundation
import AWSS3StoragePlugin
import SwiftUI
import Amplify

struct CommentListView: View {
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
    @State private var commentModel = CommentList()
    @State private var isShowingCommentTextField = false
    @State private var commentText = ""
    @State var displayName: String = "Growthday User"
    @State var profileImage: UIImage? = nil
    
    @ViewBuilder
    func CommentView(_ comment: Comment) -> some View {
        let commentAge = Formatters.howLongAgo(comment.createdAt)
        
        HStack(alignment: .top) {
            if let profileImage {
                Image(uiImage: profileImage)
                    .resizable()
                    .scaledToFit()
                    .frame(maxWidth: 36, maxHeight: 36)
                    .clipShape(Circle())
                    .padding(.trailing, 10)
            } else {
                Circle()
                    .fill(.neutral50)
                    .frame(width: 36)
                    .padding(.trailing, 10)
            }
            
            VStack(alignment: .leading) {
                HStack(alignment: .lastTextBaseline) {
                    Text(displayName)
                        .typography(.subHeading1)
                    
                    Text(commentAge)
                        .typography(.caption)
                        .foregroundStyle(.textSecondary)
                    
                    Spacer()
                    
                    /// Leaving the EDIT/DELETE operation until next PR. There are some design convos to be had due to limitations with Amplify iOS models. 
//                    Menu(content: {
//                        Button("Delete") {
//                            commentModel.delete(comment)
//                        }.buttonStyle(.inline)
//                    }) {
//                        Image(systemName: "ellipsis")
//                            .foregroundStyle(.textSecondary)
//                    }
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
        .onAppear(perform: { setProfileInfo(comment) })
    }
    
    private func setProfileInfo(_ comment: Comment) {
        Task {
            if let author = try? await comment.author, let _displayName = author.displayName {
                displayName = _displayName
            }
            
            if let profileImageKey = try? await comment.author?.profileImage?.s3Key {
                let _profileImage = await AmplifyImageService.download(key: profileImageKey)
                withAnimation {
                    profileImage = _profileImage
                }
            }
        }
    }
    
    @ViewBuilder
    func CommentInput() -> some View {
        Divider()
        HStack {
            Circle()
                .frame(width: 36)
                .padding(.trailing, 8)
            
            HStack {
                TextField("Add a comment...", text: $commentText) {
                    isShowingCommentTextField = true
                }
                .focused(focusedField, equals: .comments)
            }
            .padding([.top, .bottom], 10)
            .padding([.leading, .trailing], 12)
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(.neutral100)
                    .strokeBorder()
                    .foregroundStyle(focusedField.wrappedValue == .comments ? .accent : .neutral200)
            )
            
            Button(action: {
                withAnimation(.snappy) {
                    commentModel.create(content: commentText, parentId: player.currentItem?.entityId ?? "")
                    commentText = ""
                    focusedField.wrappedValue = .none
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
    
    var body: some View {
        VStack(spacing: 0) {
            /// Scrolling Comment list
            ScrollViewReader { proxy in
                List {
                    ForEach(commentModel.list, id: \.id) { comment in
                        CommentView(comment)
                            .listRowSeparator(.hidden)
                            .id(comment.id)
                    }
                }
                .listStyle(.plain)
                .task {
                    await commentModel.getCommentList(parentId: player.currentItem?.entityId)
                    commentModel.subscribeToCommentCreateEvents(parentId: player.currentItem?.entityId)
                    scrollToBottom(proxy: proxy)
                }
                .onChange(of: commentModel.list.count, perform: {_ in scrollToBottom(proxy: proxy) })
                .contentMargins(16, for: .scrollContent)
                .scrollIndicators(.hidden)
            }
            
            /// New Comment Section
            CommentInput()
        }
        .presentationDragIndicator(.hidden)
        .presentationDetents([.height(viewState.detailsViewHeight), .large])
        .interactiveDismissDisabled()
        .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
    }
}
