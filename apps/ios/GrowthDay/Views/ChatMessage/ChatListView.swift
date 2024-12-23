import Foundation
import SwiftUI
import Amplify

struct ChatListView: View {
    var entityId: String
    var focusedField: FocusState<MediaActionsTextInputs?>.Binding?
    @Environment(MediaPlayerModel.self) private var player

    @State private var viewModel = ChatMessageViewModel()
    @State private var isLoadingOlderMessages = false
    @State private var isUserAtBottom = true
    @State private var selectedMessageForEdit: ChatMessage?
    @State private var editedMessageText = ""
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(AuthSessionModel.self) private var authSession


    var body: some View {
        VStack(spacing: 0) {
            ZStack(alignment: .top) {
                if viewModel.isLoading {
                    ProgressView()
                        .padding(.top, 36)
                }else if viewModel.chatRoom == nil{
                    Text("Chat Room not active")
                        .padding(16)
                }

                ScrollViewReader { proxy in
                    ZStack {
                        MessageListView(proxy: proxy)

                        if !isUserAtBottom {
                            ChevronButton { scrollToBottom(proxy: proxy) }
                                .padding(.bottom, 60)
                        }
                    }.padding(.top, !viewModel.pinnedMessageList.isEmpty && focusedField?.wrappedValue != .chats ? 36: 0)
                }

                if !viewModel.pinnedMessageList.isEmpty {
                    if focusedField?.wrappedValue != .chats {
                        PinnedMessagesBanner(
                            pinnedMessages: viewModel.pinnedMessageList
                        )
                    }
                }
            }
            
        }
        .environment(viewModel)
        .onTapGesture {
            focusedField?.wrappedValue = .none
            dismissKeyboard()
        }
        .sheet(isPresented: Binding(get: { selectedMessageForEdit != nil }, set: { _ in selectedMessageForEdit = nil })) {
            if let selectedMessageForEdit {
                EditMessageModal(message: selectedMessageForEdit, editedText: $editedMessageText, onSave: { saveEditedMessage() })
                    .padding()
                    .presentationDetents([.fraction(0.3)])
                    .presentationDragIndicator(.visible)
            }
        }
    }

    @ViewBuilder
    private func MessageListView(proxy: ScrollViewProxy) -> some View {
        ScrollView {
            LazyVStack(spacing: 8) {
                ForEach(viewModel.list, id: \.id) { message in
                    MessageItemView(message: message)
                        .id(message.id)
                        .padding(.top, 2)
                        .onAppear {
                            if message == viewModel.list.first {
                                loadOlderMessages(proxy: proxy)
                            }
                        }
                        .animation(nil)
                        .contentShape(Rectangle())
                        .contextMenu {
                            ChatMessageActions(message: message, onEdit: {
                                selectedMessageForEdit = message
                                editedMessageText = message.content
                            })

                        }
                }
                VStack{}
                    .id("bottom")
                    .frame(height: 8)
                    .onAppear {
                        if !isUserAtBottom {
                            isUserAtBottom = true
                        }
                    }
                    .onDisappear {
                        if isUserAtBottom {
                            isUserAtBottom = false
                        }
                    }
            }
            .id(Int(viewModel.list.count / 100))
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .task {
                if let selfPublicProfileId = userProfileViewModel.userProfile?.publicProfileId {
                    let isModerator = authSession.user?.isInGroup(.admin) == true ||
                                      authSession.user?.isInGroup(.content) == true

                    // Fetch initial messages
                    await viewModel.getMessageList(selfPublicProfileId: selfPublicProfileId, parentId: entityId, isModerator: isModerator)

                    viewModel.subscribeToChatRoomUpdateEvents()
                    viewModel.subscribeToMessageCreateEvents()
                    viewModel.subscribeToMessageUpdateEvents()
                    viewModel.subscribeToMessageDeleteEvents()

                    // Mark the user as at the bottom initially
                    isUserAtBottom = true
                    // Scroll to the bottom
                    scrollToBottom(proxy: proxy)
                    isLoadingOlderMessages = false

                }
            }
            .onDisappear{
                viewModel.unSubscribe()
            }
            .onChange(of: viewModel.list.count) { _ in
                if isUserAtBottom {
                    if viewModel.list.count % 100 == 0{
                        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
                            scrollToBottom(proxy: proxy)
                        }
                    }else{
                        scrollToBottom(proxy: proxy)
                    }
                }
            }
            .onChange(of: focusedField?.wrappedValue) { _ in
                  if focusedField?.wrappedValue == .chats {
                      scrollToBottom(proxy: proxy)
                  }
              }
        }
        .defaultScrollAnchor(.bottom)
        .safeAreaInset(edge: .bottom) {
            if viewModel.isBanned == false {
                ChatMessageInput(focusedField: focusedField) {
                    val in sendMessage(messageText: val, proxy: proxy)
                }.ignoresSafeArea()
            }
                   
        }

    }

    @ViewBuilder
    private func ChevronButton(action: @escaping () -> Void) -> some View {
        VStack {
            Spacer()
            HStack {
                Spacer()
                Button(action: action) {
                    Image(systemName: "chevron.down.circle.fill")
                        .resizable()
                        .frame(width: 28, height: 28)
                        .foregroundColor(.neutral800)
                        .padding()
                }
            }
        }
        .transition(.opacity)
        .animation(.default, value: isUserAtBottom)
    }

    private func sendMessage(messageText: String, proxy: ScrollViewProxy) {
        withAnimation {
            viewModel.create(content: messageText, parentId: entityId, mediaPosition: player.currentPosition)
            scrollToBottom(proxy: proxy)
        }
    }

    private func loadOlderMessages(proxy: ScrollViewProxy) {
        guard !isLoadingOlderMessages, !viewModel.list.isEmpty, !isUserAtBottom else { return }
        isLoadingOlderMessages = true

        let currentTopMessageID = viewModel.list.first?.id
        Task {
            await viewModel.loadMoreMessages()
            isLoadingOlderMessages = false

            if let currentTopMessageID {
                proxy.scrollTo(currentTopMessageID, anchor: UnitPoint(x: 0.5, y: -250 / UIScreen.main.bounds.height))
            }
        }
    }

    private func scrollToBottom(proxy: ScrollViewProxy) {
        withAnimation(.snappy) {
            proxy.scrollTo("bottom", anchor: .bottom)
            isUserAtBottom = true
        }
    }

    private func saveEditedMessage() {
        guard let message = selectedMessageForEdit else { return }
        var updatedMessage = message
        updatedMessage.content = editedMessageText

        Task {
            await viewModel.edit(message: updatedMessage)
            selectedMessageForEdit = nil
            editedMessageText = ""
        }
    }
}
