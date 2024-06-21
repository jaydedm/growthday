import Foundation
import SwiftUI

struct MediaActionsTabView: View {
    @State private var activeTab: MediaActions = .outline
    
    var body: some View {
        VStack {
            TabBar()
            
            TabView(selection: $activeTab) {
                OutlineView()
                    .tag(MediaActions.outline)
                    
                ChatView()
                    .tag(MediaActions.comments)
                    
                NotesView()
                    .tag(MediaActions.notes)
                    
            }.tabViewStyle(.page(indexDisplayMode: .never))
        }
    }
    
    @ViewBuilder
    func TabBar() -> some View {
        ZStack {
            GeometryReader {
                let width = $0.size.width
                let borderWidth = width / CGFloat(MediaActions.allCases.count)
                let selectedTabIndex = CGFloat(MediaActions.allCases.firstIndex(of: activeTab) ?? 1)
                
                /// Tab items
                VStack {
                    Spacer()
                    HStack(spacing: 0) {
                        ForEach(MediaActions.allCases, id: \.rawValue) {tab in
                            let isSelected = activeTab == tab
                            let textColor = isSelected ? Color(.textPrimary) : Color(.textSecondary)
                            
                            Text(tab.rawValue)
                                .typography(.heading5)
                                .foregroundStyle(textColor)
                                .padding(.vertical, 12)
                                .frame(maxWidth: .infinity)
                                .onTapGesture {
                                    withAnimation(.snappy) {
                                        activeTab = tab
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

/// Begin placeholder views for Outline, Chat, and Notes
struct OutlineView: View {
    var body: some View {
        VStack {
            Text("Outline")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

struct ChatView: View {
    var body: some View {
        VStack {
            Text("Chat")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

struct NotesView: View {
    var body: some View {
        VStack {
            Text("Notes")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

enum MediaActions: String, CaseIterable {
    case outline = "Outline"
    case comments = "Comments"
    case notes = "Notes"
}

#Preview {
    MediaActionsTabView()
}
