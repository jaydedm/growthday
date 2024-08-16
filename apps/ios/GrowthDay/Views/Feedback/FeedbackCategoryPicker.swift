import SwiftUI

struct FeedbackCategoryPicker: View {
    var title: String
    @Binding var selection: String
    var categories: [String]
    
    var body: some View {
        HStack {
            Text(title)
                .typography(.body)
            Spacer()
            Menu {
                ForEach(categories, id: \.self) { category in
                    Button(action: {
                        selection = category
                    }) {
                        Text(category).typography(.body)
                    }
                }
            } label: {
                HStack {
                    Text(selection.isEmpty ? "Select" : selection)
                        .foregroundColor(.accentColor)
                        .typography(.body)
                    Image(systemName: "chevron.down")
                        .foregroundColor(.accentColor)
                }
            }.onAppear {
                if selection.isEmpty, let firstCategory = categories.first {
                    selection = firstCategory
                }
            }
        }
    }
}
