import Foundation
import SwiftUI

struct CommentListView: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    @State private var isShowingCommentTextField = false
    @State private var commentText = ""
    @FocusState var isFocused: Bool
    @State private var comments: [Int] = Array(1...3)
    
    @ViewBuilder
    func CommentView() -> some View {
        HStack(alignment: .top) {
            Circle()
                .frame(width: 36)
                .padding(.trailing, 10)
            VStack(alignment: .leading) {
                HStack(alignment: .lastTextBaseline) {
                    Text("Chris Windings")
                        .typography(.subHeading1)
                    Text("3 Days Ago")
                        .typography(.caption)
                        .foregroundStyle(.textSecondary)
                }
                .padding(.bottom, 2)
                Text("This is a test comment. I am sharing thoughts that are probably going to require multiple lines. It's a pretty good thought imo.")
                    .typography(.body)
                    .padding(.bottom, 8)
                
                HStack {
                    Button("Like") {
                        print("like")
                    }
                    .buttonStyle(.inline)
                    Spacer()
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
                .focused($isFocused)
                .onChange(of: isFocused) {
                    if isFocused {
                        viewState.isShowingDetails = false
                    } else {
                        viewState.isShowingDetails = true
                    }
                }
            }
            .padding([.top, .bottom], 10)
            .padding([.leading, .trailing], 12)
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(.neutral100)
                    .strokeBorder()
                    .foregroundStyle(isFocused ? .accent : .neutral200)
            )
            
            Button(action: { print("comment") }) {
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
            if let lastComment = comments.last {
                proxy.scrollTo(lastComment, anchor: .bottom)
            }
        }
    }
    
    var body: some View {
        VStack(spacing: 0) {
            /// Scrolling Comment list
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(spacing: 12) {
                        ForEach(comments, id: \.self) {index in
                            CommentView()
                            .padding(.bottom, 12)
                            .id(index)
                        }
                    }
                }
                .onAppear { scrollToBottom(proxy: proxy)}
                .onChange(of: comments, perform: {_ in scrollToBottom(proxy: proxy) })
                .scrollIndicators(.hidden)
                .padding([.leading, .trailing], 16)
            }
            
            /// New Comment Section
            CommentInput()
        }
        .presentationDragIndicator(isFocused ? .visible : .hidden)
        .presentationDetents([.height(isFocused ? 200 : viewState.detailsViewHeight), .large])
        .interactiveDismissDisabled()
        .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
    }
}

#Preview {
    CommentListView().environment(MediaPlayerViewState())
}
