import Foundation
import SwiftUI

struct MediaActionsTabView: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
    @FocusState private var focusedField: MediaActionsTextInputs?
    
    func handleFocusChange(_ value: MediaActionsTextInputs?) {
        switch value {
        case .comments:
            viewState.isShowingDetails = false
        case .notes:
            viewState.isShowingDetails = false
        default:
            viewState.isShowingDetails = true
        }
    }
    
    func handleTabChange(_ value: MediaActions) {
        focusedField = .none
    }
    
    var body: some View {
        VStack(spacing: 0) {
            TabBar()
            
            TabView(selection: viewState.activeTabBinding) {
                CourseOutlineView()
                    .tag(MediaActions.outline)
                CommentListView(focusedField: $focusedField)
                    .tag(MediaActions.comments)
                NotesView()
                    .tag(MediaActions.notes)
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .presentationDetents([.height(viewState.detailsViewHeight)])
            .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
            .interactiveDismissDisabled()
            .onChange(of: viewState.activeTab, perform: { handleTabChange($0) })
            .onChange(of: focusedField, perform: { handleFocusChange($0) })
        }
    }
    
    @ViewBuilder
    func NotesView() -> some View {
        VStack {
            if let currentItem = player.currentItem,
               let entityId = currentItem.entityId,
               let entityType = currentItem.entityType {
                MediaNoteView(entityId: entityId, entityType: entityType, focusedField: $focusedField)}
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
                                        viewState.activeTab = tab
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

enum MediaActions: String, CaseIterable {
    case outline = "Outline"
    case comments = "Comments"
    case notes = "Notes"
}

enum MediaActionsTextInputs {
    case comments, notes
}
