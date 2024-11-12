import Foundation
import SwiftUI

struct MediaActionsTabView: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
    @FocusState private var focusedField: MediaActionsTextInputs?
    @State private var socialProofModel = SocialProofModel()
    @State private var entityLikesModel = EntityLikesViewModel()

    func handleFocusChange(_ value: MediaActionsTextInputs?) {
        switch value {
        case .comments:
            viewState.isShowingDetails = false
        case .notes:
            viewState.isShowingDetails = false
        case .chats:
            viewState.isShowingDetails = false
        default:
            viewState.isShowingDetails = true
        }
    }

    func handleTabChange(_ value: MediaActions) {
        dismissKeyboard()
        focusedField = .none
    }

    var body: some View {
        VStack(spacing: 0) {
            TabBar()

            TabView(selection: viewState.activeTabBinding) {
                if (player.currentItem?.entityType == .courseLesson) {
                    CourseOutlineView()
                        .tag(MediaActions.outline)
                }
                MediaCommentView(focusedField: $focusedField)
                    .tag(MediaActions.comments)
                NotesView()
                    .tag(MediaActions.notes)
                MediaChatView(focusedField: $focusedField)
                    .tag(MediaActions.chats)
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .onChange(of: viewState.activeTab) { handleTabChange(viewState.activeTab) }
            .onChange(of: focusedField) { handleFocusChange(focusedField) }
        }
    }

    @ViewBuilder
    func NotesView() -> some View {
        VStack {
            if let currentItem = player.currentItem,
               let entityId = currentItem.entityId,
               let entityType = currentItem.entityType {
                MediaNoteView(parentId: entityId, parentType: .entity, entityType: entityType, interactiveDismissDisabled: true) { isFocused in
                    if isFocused {
                        focusedField = .notes
                        handleFocusChange(.notes)
                    } else {
                        focusedField = .none
                        handleFocusChange(nil)
                    }
                }
            }
        }
    }

    @ViewBuilder
    func TabBar() -> some View {
        ZStack {
            GeometryReader {
                let width = $0.size.width
                let borderWidth = width / CGFloat(MediaActions.allCases.count)
                let selectedTabIndex = CGFloat(MediaActions.allCases.firstIndex(of: viewState.activeTab) ?? 1)

                /// Tab items
                VStack {
                    Spacer()
                    HStack(spacing: 0) {
                        ForEach(MediaActions.allCases, id: \.rawValue) { tab in
                            let isSelected: Bool = viewState.activeTab == tab
                            let textColor: Color = isSelected ? Color(.textPrimary) : Color(.textSecondary)

                            let isChatVisible: Bool = player.currentItem?.entityType == .event &&
                                (player.currentItem?.liveState == EntityLiveState.live.rawValue ||
                                 player.currentItem?.liveState == EntityLiveState.onDemand.rawValue ||
                                 player.currentItem?.liveState == EntityLiveState.ended.rawValue)
                            let isCommentVisible: Bool = !isChatVisible
                            let isLikeButtonVisible: Bool = player.currentItem?.entityType != .courseLesson
                            let isOutlineVisible: Bool = player.currentItem?.entityType == .courseLesson

                            Spacer()

                            if tab == .outline {
                                if isOutlineVisible {
                                    tabItemView(tab: tab, textColor: textColor)
                                } else if isLikeButtonVisible {
                                    EntityLikesView(
                                        socialProofModel: socialProofModel,
                                        entityLikesViewModel: entityLikesModel
                                    )
                                    .frame(maxWidth: .infinity)
                                    .onAppear {
                                        if let parentId = player.currentItem?.entityId {
                                            Task { await socialProofModel.getOrCreate(parentId) }
                                        }
                                    }
                                    .onChange(of: player.currentItem?.entityId) {
                                        if let parentId = player.currentItem?.entityId {
                                            Task { await socialProofModel.getOrCreate(parentId) }
                                        }
                                    }
                                }

                            } else if tab == .chats {
                                if isChatVisible {
                                    tabItemView(tab: tab, textColor: textColor)
                                        .onFirstAppear{
                                            viewState.activeTab = .chats
                                        }
                                }
                            } else if tab == .comments {
                                if isCommentVisible {
                                    tabItemView(tab: tab, textColor: textColor)
                                }
                            } else if tab == .notes {
                                tabItemView(tab: tab, textColor: textColor)
                            }

                            Spacer()
                        }
                    }
                    Spacer()
                }

                /// Divider aligned to top of View
                VStack {
                    Rectangle()
                        .fill(.neutral600)
                        .opacity(0.24)
                        .frame(width: width, height: 1)
                        .edgesIgnoringSafeArea(.horizontal)
                    Spacer()
                }

                /// Thick Divider that changes with currently selected tab
                VStack {
                    Spacer()
                    Rectangle()
                        .fill(.black)
                        .frame(width: borderWidth, height: 2)
                        .offset(x: borderWidth * selectedTabIndex, y: 0.5)
                        .edgesIgnoringSafeArea(.horizontal)
                }

                /// Divider aligned to bottom of View
                VStack {
                    Spacer()
                    Rectangle()
                        .fill(.neutral600)
                        .opacity(0.24)
                        .frame(width: width, height: 1)
                        .edgesIgnoringSafeArea(.horizontal)
                }
            }
        }.frame(height: 60)
    }

    @ViewBuilder
    private func tabItemView(tab: MediaActions, textColor: Color) -> some View {
        Text(tab.rawValue)
            .typography(.heading5)
            .foregroundStyle(textColor)
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity)
            .onTapGesture {
                withAnimation(.snappy) {
                    viewState.activeTab = tab
                    focusedField = nil
                }
            }
    }

}

enum MediaActions: String, CaseIterable {
    case outline = "Outline"
    case comments = "Comments"
    case chats = "Chats"
    case notes = "Notes"
}

enum MediaActionsTextInputs {
    case comments, notes, chats
}
