import SwiftUI
import Amplify

@Observable
class ChatMessageViewModel {
    var list: [ChatMessage] = []
    
    var onChatRoomUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<ChatRoom>>?
    var onChatRoomUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
    
    var onMessageCreateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<ChatMessage>>?
    var onMessageCreateSubscriptionState: SubscriptionConnectionState = .disconnected
    
    var onMessageUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<ChatMessage>>?
    var onMessageUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
    
    var onMessageDeleteSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<DeleteChatMessageResponse>>?
    var onMessageDeleteSubscriptionState: SubscriptionConnectionState = .disconnected
    
    var isLoading: Bool = true
    
    var isAtBottom: Bool = true
    private var nextToken: String? = nil
    var chatRoom: ChatRoom?
    var selfPublicProfileId: String?
    var isModerator: Bool = false
    var isBanned: Bool = false
    var pinnedMessageList: [String: ChatMessage] = [:]
    var hasMoreData: Bool = true
    private var isFetching: Bool = false
    
    var createdMessageIds : Set<String> = []
    
    deinit {
        unSubscribe()
    }
    
    func unSubscribe(){
        onChatRoomUpdateSubscription?.cancel()
        onMessageCreateSubscription?.cancel()
        onMessageUpdateSubscription?.cancel()
        onMessageDeleteSubscription?.cancel()
    }
    
    func getMessageList(selfPublicProfileId: String, parentId: String?, isModerator: Bool) async {
        guard let parentId = parentId else { return }
        self.selfPublicProfileId = selfPublicProfileId
        
        guard let response = await GrowthDayAPI.query(request: .listChatRoomsByEntity(entityId: parentId)) else {
            print("Error: Failed to fetch chat rooms.")
            isLoading = false
            return
        }
        
        guard let chatRoom = response.items.first else { return }
        
        self.chatRoom = chatRoom
        self.isModerator = isModerator
        
        if chatRoom.bannedUsers?.contains(where: { id in
            id == selfPublicProfileId
        }) == true {
            isBanned = true
        }
        
        // Fetch initial messages
        await loadMoreMessages()
        await loadPinnedMessages()
    }
    
    @MainActor
    func loadPinnedMessages() async {
        guard let roomId = chatRoom?.id else { return }
        
        // Fetch more messages using pagination
        guard let messageResponse = await GrowthDayAPI.query(
            request: .listChatMessageByRoomIdAndPinnedState(roomId: roomId, pinnedState: .pinned)
        ) else {
            print("Error: Failed to fetch pinned chat messages.")
            return
        }
        
        for message in messageResponse.items {
            pinnedMessageList[message.id] = message
        }
    }
    
    func loadMoreMessages() async {
        guard let roomId = chatRoom?.id else { return }
        guard !isFetching && hasMoreData else { return }
        isFetching = true
        
        // Fetch more messages using pagination
        guard let messageResponse = await GrowthDayAPI.query(
            request: .listChatMessageByRoomIdAndCreatedAt(roomId: roomId, limit: 50, nextToken: nextToken)
        ) else {
            print("Error: Failed to fetch chat messages.")
            self.isFetching = false
            return
        }
        
        // Reverse the messages to maintain chronological order (oldest to newest)
        let newMessages = messageResponse.items.reversed()
        
        // Append older messages to the beginning of the list
        list.insert(contentsOf: newMessages, at: 0)
        
        // Update the pagination token for the next batch of older messages
        nextToken = messageResponse.nextToken
        hasMoreData = messageResponse.nextToken != nil
        isLoading = false
        self.isFetching = false
    }
    
    func create(content: String, parentId: String, mediaPosition: Double = 0) {
        guard let roomId = chatRoom?.id else { return }
        Task {
            let htmlContent = "<p>\(content.replacingOccurrences(of: "\n", with: "<br>"))</p>"
            if let response = await GrowthDayAPI.mutate(request: .createChatMessage(content: htmlContent, roomId: roomId, mediaPosition: mediaPosition)){
                list.append(response)
                createdMessageIds.insert(response.id)
            }
        }
    }
    
    @MainActor
    func delete(message: ChatMessage) async {
        
        if let response = await GrowthDayAPI.mutate(request: .deleteChatMessage(id: message.id)) {
            if let index = list.firstIndex(where: { $0.id == message.id }) {
                list.remove(at: index)
            }
            pinnedMessageList.removeValue(forKey: message.id)
        }
    }
    
    @MainActor
    func edit(message: ChatMessage) async {
        if let response = await GrowthDayAPI.mutate(request: .updateChatMessage(id: message.id, content: message.content, pinnedState: message.pinnedState)) {
            if let index = list.firstIndex(where: { $0.id == message.id }) {
                list[index].content = response.content
                list[index].pinnedState = response.pinnedState
                list[index].updatedAt = response.updatedAt
            }
            if response.pinnedState == .pinned {
                pinnedMessageList[response.id] = response
            } else {
                pinnedMessageList.removeValue(forKey: response.id)
            }
        }
    }
    
    
    func banUser(profileId: String) async {
        guard let roomId = chatRoom?.id else { return }
        
        var bannedUsers = chatRoom?.bannedUsers ?? []
        bannedUsers.append(profileId)
        
        if let response = await GrowthDayAPI.mutate(request: .updateChatRoomBannedUsers(id: roomId, bannedUsers: bannedUsers)) {
            chatRoom = response
        }
    }
    
    
    
    func subscribeToMessageCreateEvents() {
        guard let roomId = chatRoom?.id else { return }
        if onMessageCreateSubscriptionState != .disconnected { return }
        
        Task {
            onMessageCreateSubscription = await GrowthDayAPI.subscribe(request: .onChatMessageCreateSubscription(roomId: roomId))
            
            if let onMessageCreateSubscription {
                for try await subscriptionEvent in onMessageCreateSubscription {
                    await handleMessageCreationEvent(subscriptionEvent)
                }
            }
        }
    }
    
    @MainActor
    private func handleMessageCreationEvent(_ event: GraphQLSubscriptionEvent<ChatMessage>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let message):
                if createdMessageIds.contains(message.id){
                    createdMessageIds.remove(message.id)
                }else{
                    list.append(message)
                }
                if message.pinnedState == .pinned {
                    pinnedMessageList[message.id] = message
                } else {
                    pinnedMessageList.removeValue(forKey: message.id)
                }
            default:
                break
            }
        default:
            break
        }
    }
    
    
    func subscribeToMessageUpdateEvents() {
        guard let roomId = chatRoom?.id else { return }
        if onMessageUpdateSubscriptionState != .disconnected { return }
        
        Task {
            onMessageUpdateSubscription = await GrowthDayAPI.subscribe(request: .onChatMessageUpdateSubscription(roomId: roomId))
            
            if let onMessageUpdateSubscription {
                for try await subscriptionEvent in onMessageUpdateSubscription {
                    await handleMessageUpdationEvent(subscriptionEvent)
                }
            }
        }
    }
    
    @MainActor
    private func handleMessageUpdationEvent(_ event: GraphQLSubscriptionEvent<ChatMessage>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let message):
                if let index = list.firstIndex(where: { $0.id == message.id }) {
                    list[index].content = message.content
                    list[index].pinnedState = message.pinnedState
                    list[index].updatedAt = message.updatedAt
                }
                if message.pinnedState == .pinned {
                    pinnedMessageList[message.id] = message
                } else {
                    pinnedMessageList.removeValue(forKey: message.id)
                }
            default:
                break
            }
        default:
            break
        }
    }
    
    
    func subscribeToChatRoomUpdateEvents() {
        guard let roomId = chatRoom?.id else { return }
        if onChatRoomUpdateSubscriptionState != .disconnected { return }
        
        Task {
            onChatRoomUpdateSubscription = await GrowthDayAPI.subscribe(request: .onChatRoomUpdateSubscription(roomId: roomId))
            
            if let onChatRoomUpdateSubscription {
                for try await subscriptionEvent in onChatRoomUpdateSubscription {
                    handleChatRoomUpdationEvent(subscriptionEvent)
                }
            }
        }
    }
    
    private func handleChatRoomUpdationEvent(_ event: GraphQLSubscriptionEvent<ChatRoom>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let room):
                chatRoom = room
            default:
                break
            }
        default:
            break
        }
    }
    
    func subscribeToMessageDeleteEvents() {
        guard let roomId = chatRoom?.id else { return }
        if onMessageDeleteSubscriptionState != .disconnected { return }
        
        Task {
            onMessageDeleteSubscription = await GrowthDayAPI.subscribe(request: .onChatMessageDeleteSubscription(roomId: roomId))
            
            if let onMessageDeleteSubscription {
                for try await subscriptionEvent in onMessageDeleteSubscription {
                    await handleMessageDeletionEvent(subscriptionEvent)
                }
            }
        }
    }
    
    @MainActor
    private func handleMessageDeletionEvent(_ event: GraphQLSubscriptionEvent<DeleteChatMessageResponse>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let message):
                if let index = list.firstIndex(where: { $0.id == message.id }) {
                    list.remove(at: index)
                }
                pinnedMessageList.removeValue(forKey: message.id)
                
            default:
                break
            }
        default:
            break
        }
    }
    
    
}
