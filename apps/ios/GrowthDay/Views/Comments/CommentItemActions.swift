import SwiftUI

struct CommentItemActions: View {
    var comment: CommentItem
    var onEdit: () -> Void
    
    @Environment(CommentListViewModel.self) var viewModel
    
    @State var isUserSelf = false
    
    var body: some View {
        VStack{
            if isUserSelf {
                Button(action: {
                    onEdit()
                }) {
                    Label("Edit", systemImage: "pencil")
                }
           
                Button(role: .destructive, action: {
                    viewModel.delete(comment)
                }) {
                    Label("Delete", systemImage: "trash")
                }
                
                
                if !(comment.images?.isEmpty ?? true) {
                    Button(role: .destructive, action: {
                        viewModel.deleteImage(comment)
                    }) {
                        Label("Remove Image", systemImage: "trash")
                    }
                }
            }
            
            
        }
        .onFirstAppear {
            Task{
                let publicProfileId = comment.author?.publicProfileId
                isUserSelf = viewModel.selfPublicProfileId == publicProfileId
            }
        }
        
    }
    
}
