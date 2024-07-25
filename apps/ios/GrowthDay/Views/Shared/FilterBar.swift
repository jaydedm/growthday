import SwiftUI

struct FilterBar: View {
    @Binding var selectedItem: Filterable
    @Binding var filterItems: [Filterable]
    var isShowingIcons: Bool = true

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack {
                Spacer(minLength: 12)
                ForEach(filterItems, id: \.text) { item in
                    Button(action: { selectedItem = item }) {
                            HStack {
                                if isShowingIcons, let iconName = item.iconName {
                                    Image(systemName: iconName)
                                        .resizable()
                                        .frame(maxHeight: 20)
                                }
                                Text(item.text)
                            }
                            .frame(height: 36)
                            .padding(.horizontal, 12)
                            .background(item.text == selectedItem.text ? .blue : .neutral50)
                            .foregroundColor(item.text == selectedItem.text ? Color(UIColor.systemBackground) : .primary)
                            .cornerRadius(4)
                        }
                        .buttonStyle(PlainButtonStyle())
                        .padding(2)
                        .cornerRadius(8)
                    }
            }
        }
    }
}

protocol Filterable {
    var text: String { get }
    var iconName: String? { get }
}

/// Preview / Example
struct FilterBarPreviewWrapper: View {
    @State var selectedItem: Filterable = PreviewFilterItems.first
    @State var previewFilterItems: [any Filterable] = PreviewFilterItems.allCases
    
    var body: some View {
        FilterBar(selectedItem: $selectedItem, filterItems: $previewFilterItems)
    }
}

struct FilterBarPreviewProvider: PreviewProvider {
    static var previews: some View {
        FilterBarPreviewWrapper()
    }
}

enum PreviewFilterItems: Filterable, CaseIterable {
    case first
    case second
    case third
    case fourth
    case fifth
    
    var text: String {
        switch self {
        case .first:
            return "First"
        case .second:
            return "Second"
        case .third:
            return "Third"
        case .fourth:
            return "Fourth"
        case .fifth:
            return "Fifth"
        }
    }
    
    var iconName: String? {
        switch self {
        case .first:
            return "camera"
        case .second:
            return "visionpro"
        case .third:
            return nil
        case .fourth:
            return "iphone"
        case .fifth:
            return "macbook.gen2"
        }
    }
}
