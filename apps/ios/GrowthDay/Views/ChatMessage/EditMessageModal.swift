import SwiftUI

struct EditMessageModal: View {
    var message: ChatMessage
    @Binding var editedText: String
    var onSave: () -> Void
    
    var body: some View {
        VStack {
            HStack{
                Spacer()
                Button(action: {
                    onSave()
                }) {
                    Text("Save")
                }
                .buttonStyle(.inline, isDisabled: editedText.isEmpty)
                .disabled(editedText.isEmpty)
            }
            .padding(.bottom, 16)

        
            
            ZStack(alignment: .leading) {
                TextEditor(text: $editedText)
                    .typography(.body)
                    .frame(height: 100)
                
            }
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(Color.gray.opacity(0.2))
            )
            .padding(.horizontal, 4)
            .overlay(
                RoundedRectangle(cornerRadius: 10)
                    .stroke( Color.blue , lineWidth: 1)
            )
            
            
            Spacer()
        }
        
    }
    
    
}
