import SwiftUI

struct CommunityChat: View {
    @FocusState.Binding var focusedField: MediaActionsTextInputs?
    @State var chatTabs: [any Filterable] = CommunityChatTabs.allCases
    @State var selectedTab: Filterable = CommunityChatTabs.general
    
    @State var isChpcChatLocked = true
    @State var isUltraChatLocked = true
    
    var body: some View {
        VStack {
            if focusedField != .comments {
                FilterBar(selectedItem: $selectedTab, filterItems: $chatTabs)
                    .padding(.bottom, 8)
            }
            
            switch selectedTab {
                case CommunityChatTabs.general:
                    generalChat
                case CommunityChatTabs.chpc:
                    chpcChat
                case CommunityChatTabs.ultra:
                    ultraChat
                default:
                    generalChat
            }
        }
        .padding(.bottom, 8)
        .track("Community Chat")
        .task{
            if await RevenueCatService.hasValidEntitlement([.chpcNew, .chpcActive]) {
                isChpcChatLocked = false
            }
            if await RevenueCatService.hasValidEntitlement([.ultra]) {
                isUltraChatLocked = false
            }
        }
    }
    
    @ViewBuilder
    private var generalChat: some View {
        CommentListView(focusedField: $focusedField, parentId: "general-community-chat", parentType: .communityChat, openReplyInSheet: true, defaultScrollAnchor: .bottom)
            .onTapGesture {
                focusedField = nil
            }
    }
    
    @ViewBuilder
    private var chpcChat: some View {
        if isChpcChatLocked {
            lockedChatView(
                message: "This is a private space for CHPC members only",
                url: URL(string: "https://www.growthday.com/chpc")!
            )
        } else {
            CommentListView(focusedField: $focusedField, parentId: "chpc-community-chat", parentType: .communityChat, openReplyInSheet: true, defaultScrollAnchor: .bottom)
                .onTapGesture {
                    focusedField = nil
                }
        }
    }
    
    @ViewBuilder
    private var ultraChat: some View {
        if isUltraChatLocked {
            lockedChatView(
                message: "This is a private space for ULTRA members only",
                url: URL(string: "https://www.growthday.com/ultra")!
            )
        } else {
            CommentListView(focusedField: $focusedField, parentId: "ultra-community-chat", parentType: .communityChat, openReplyInSheet: true, defaultScrollAnchor: .bottom)
                .onTapGesture {
                    focusedField = nil
                }
        }
    }
    
    @ViewBuilder
    private func lockedChatView(message: String, url: URL) -> some View {
        VStack(spacing: 20) {
            Image(systemName: "lock.circle.fill")
                .font(.system(size: 50))
                .foregroundColor(.neutral400)
            
            Text(message)
                .typography(.subHeading1)
                .foregroundColor(.textSecondary)
                .multilineTextAlignment(.center)
            
            Link("Learn more", destination: url)
                .foregroundStyle(Color.white)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Color.blue)
                .cornerRadius(25)
            
        }
        .padding()
        Spacer()
    }
}

enum CommunityChatTabs: Filterable, CaseIterable {
    case general, chpc, ultra
    
    var text: String {
        switch self {
        case .general: return "General"
        case .chpc: return "CHPC"
        case .ultra: return "ULTRA"
        }
    }
    
    var iconName: String? {
        return nil
    }
}
