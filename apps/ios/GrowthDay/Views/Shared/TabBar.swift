import Foundation
import SwiftUI

struct TabBar: View {
    @Binding var selectedTab: TabBarItem
    var tabBarItems: [TabBarItem]
    
    var body: some View {
        ZStack {
            GeometryReader {
                let width = $0.size.width
                let borderWidth = width / CGFloat(tabBarItems.count)
                let selectedTabIndex = CGFloat(tabBarItems.firstIndex(where: { $0.text == selectedTab.text }) ?? 0)
                
                /// Tab items
                VStack {
                    HStack(alignment: .center, spacing: 0) {
                        ForEach(Array(tabBarItems), id: \.text) { tabBarItem in
                            let isSelected = selectedTab.text == tabBarItem.text
                            let textColor = isSelected ? Color(.textPrimary) : Color(.textSecondary)

                            Spacer()
                            
                            Button(action: {
                                withAnimation(.snappy) {
                                    selectedTab = tabBarItem
                                }
                            }) {
                                Text(tabBarItem.text)
                                    .typography(.heading5)
                                    .foregroundStyle(textColor)
                                    .padding(.vertical, 12)
                            }
                            .locked(tabBarItem.requiredEntitlements)
                            .buttonStyle(.plain)
                            
                            Spacer()
                        }
                    }
                }
                
                /// Thick Divider that changes with currently selected tab
                VStack {
                    Spacer()
                    Rectangle()
                        .fill(.tint)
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
        }.frame(height: 45)
    }
}

struct TabBarItem: Hashable {
    var text: String
    var requiredEntitlements: [Entitlement]
    
    init(text: String, requiredEntitlements: [Entitlement] = []) {
        self.text = text
        self.requiredEntitlements = requiredEntitlements
    }
    
    static func == (lhs: TabBarItem, rhs: TabBarItem) -> Bool {
        lhs.text == rhs.text
    }
    
    func hash(into hasher: inout Hasher) {
        hasher.combine(text)
    }
}
