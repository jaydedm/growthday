import SwiftUI
import Amplify

struct JournalCreatePlaceholder: View {
    @State var selectedItem: JournalType = .custom
    @State var isActive = false
    @Environment(ListJournalModel.self) var viewModel
    @State private var isPrivacyModalPresented: Bool = false
    @Environment(\.colorScheme) var colorScheme
    @State private var navigationPath: [JournalNavigationItem] = []
    
    var body: some View {
        NavigationStack(path: $navigationPath) {
            VStack {
                JournalPromptBar(
                    backgroundColor: colorScheme == .dark ? .black : .white,
                    action: { selectedPrompt in
                        selectedItem = selectedPrompt
                        navigationPath.append(JournalNavigationItem(path: "JournalCreate", journalType: selectedPrompt))
                    }
                )
                .padding(.horizontal, 16)
                
                ZStack {
                    VStack(alignment: .leading) {
                        ZStack(alignment: .topLeading) {
                            Text("What's on your mind?")
                                .foregroundStyle(.textPrimary)
                        }
                        .opacity(0.3)
                        .padding(.horizontal, 16)
                        .frame(height: 60)
                        
                        HStack {
                            Image(systemName: "photo.badge.plus")
                                .resizable()
                                .frame(width: 24, height: 20)
                                .foregroundColor(.gray)
                            Spacer()
                                .padding(.horizontal, 8)
                                .padding(.vertical, 2)
                                .cornerRadius(8)
                                .disabled(true)
                        }
                        .padding()
                    }
                    .allowsHitTesting(false)
                    .background(Color(UIColor.systemBackground))
                    .cornerRadius(8)
                }
                .padding(.horizontal, 16)
                .contentShape(Rectangle())
                .onTapGesture {
                    selectedItem = .custom
                    navigationPath.append(JournalNavigationItem(path: "JournalCreate", journalType: .custom))
                }
            }
            .navigationDestination(for: JournalNavigationItem.self) { item in
                if item.path == "JournalCreate" {
                    JournalCreate(viewModel: viewModel, defaultJournalType: item.journalType)
                        .toolbar {
                            Toolbars.journalCreateToolbar(
                                title: "Create Entry",
                                isPrivacyModalPresented: $isPrivacyModalPresented
                            )
                        }
                }
            }
        }
    }
}

struct JournalPromptBar: View {
    var selectedPrompt: JournalType?
    var backgroundColor: Color
    var action: (_ prompt: JournalType) -> Void?
    
    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack {
                ForEach(JournalType.allCases, id: \.self) { type in
                    JournalPromptButton(
                        journalType: type,
                        backgroundColor: backgroundColor,
                        isSelected: selectedPrompt?.rawValue == type.rawValue,
                        action: action
                    )
                }
            }
        }
    }
}

struct JournalPromptButton: View {
    let journalType: JournalType
    let backgroundColor: Color
    let isSelected: Bool
    let action: (_ prompt: JournalType) -> Void?
    
    var body: some View {
        if journalType != .custom{
            Button(action: { action(journalType) }) {
                HStack {
                    if let iconName = journalType.iconName {
                        Image(isSelected ? "\(iconName)-white" : iconName)
                            .font(.title3)
                    }
                    Text(journalType.text)
                        .typography(.body)
                    if isSelected {
                        Spacer()
                        Image(systemName: "xmark")
                            .typography(.body)
                            .foregroundColor(.white)
                            .onTapGesture {
                                action(.custom)
                            }
                    }
                }
                .padding(.vertical, 8)
                .padding(.horizontal, 12)
                .background(isSelected ? .blue : backgroundColor)
                .foregroundColor(isSelected ? .white : .primary)
            }
            .buttonStyle(PlainButtonStyle())
            .cornerRadius(12)
            .padding(.trailing, 8)
        }
    }
}


struct JournalNavigationItem: Hashable {
    let path: String
    let journalType: JournalType
}


struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        JournalCreatePlaceholder()
    }
}
