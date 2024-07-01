import Foundation
import SwiftUI

struct MediaActionsTabView: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        VStack(spacing: 0) {
            TabBar()
            
            TabView(selection: viewState.activeTabBinding) {
                CourseOutlineView()
                    .tag(MediaActions.outline)
                ChatView()
                    .tag(MediaActions.comments)
                NotesView()
                    .tag(MediaActions.notes)
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .presentationDetents([.height(viewState.detailsViewHeight)])
            .interactiveDismissDisabled()
            .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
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
                        ForEach(MediaActions.allCases, id: \.rawValue) {tab in
                            let isSelected = viewState.activeTab == tab
                            let textColor = isSelected ? Color(.textPrimary) : Color(.textSecondary)
                            
                            Text(tab.rawValue)
                                .typography(.heading5)
                                .foregroundStyle(textColor)
                                .padding(.vertical, 12)
                                .frame(maxWidth: .infinity)
                                .onTapGesture {
                                    withAnimation(.snappy) {
                                        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to:nil, from:nil, for:nil)
                                        viewState.activeTab = tab
                                        viewState.isShowingDetails = true
                                    }
                                }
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
}

/// Begin placeholder views for Chat, and Notes
struct ChatView: View {
    var body: some View {
        VStack {
            CommentListView()
        }
    }
}

struct NotesView: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        VStack {
            if let currentItem = player.currentItem,
               let entityId = currentItem.entityId,
               let entityType = currentItem.entityType {
                MediaNoteView(entityId: entityId, entityType: entityType)}
        }
    }
}

enum MediaActions: String, CaseIterable {
    case outline = "Outline"
    case comments = "Comments"
    case notes = "Notes"
}
