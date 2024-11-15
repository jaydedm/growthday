import SwiftUI

struct SearchForm: View {
    @ObservedObject var formModel: SearchModel
    @State var showClearTextFieldButton = false
    @FocusState var fieldIsFocused: Bool

    func handleInput(input: String) {
        showClearTextFieldButton = !input.isEmpty
    }
    
    var body: some View {
        HStack {
            HStack {
                SwiftUI.Image(systemName: "magnifyingglass")
                    .foregroundStyle(.neutral800)
                
                TextField("Search Topics or Teachers", text: $formModel.query)
                    .focused($fieldIsFocused)
                    .textFieldStyle(PlainTextFieldStyle())
                    .submitLabel(.search)
                
                if showClearTextFieldButton {
                    Button(action: formModel.reset) {
                        SwiftUI.Image(systemName: "xmark.circle.fill").tint(.accent)
                    }
                }
            }
            .onReceive(formModel.$query, perform: handleInput)
            .onReceive(formModel.$debouncedQuery) {value in
                Task {
                    if !value.isEmpty {
                        await formModel.search(query: value)
                    }
                }
            }
            .padding()
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(.elevation1)
            )
            .shadow(color: .black.opacity(0.05), radius: 2, x: 0, y: 1)
        }
    }
}

#Preview {
    SearchForm(formModel: SearchModel())
}
