import SwiftUI

struct JournalSearchBar: View {
    @Environment(SearchJournalModel.self) var viewModel
    @FocusState private var fieldIsFocused: Bool
    
    var body: some View {
        @Bindable var viewModel = viewModel

        HStack {
            Image(systemName: "magnifyingglass")
                .foregroundColor(.gray)
            
            TextField("Search", text: $viewModel.query, onCommit: {
                viewModel.search()
            })
            .focused($fieldIsFocused)
            .keyboardType(.default)
            .submitLabel(.search)
            .textFieldStyle(PlainTextFieldStyle())
            
            if !viewModel.query.isEmpty {
                Button(action: {
                    viewModel.query = ""
                    viewModel.search()
                }) {
                    Image(systemName: "xmark.circle.fill").foregroundColor(.accentColor)
                }
            }
        }.padding()
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .strokeBorder()
                    .foregroundColor(fieldIsFocused ? .accentColor : .backgroundSecondary)
                    .background(Color(UIColor.systemBackground))
                
            )
            .cornerRadius(8)
            .padding(.trailing, 6)
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
        
    }
}
