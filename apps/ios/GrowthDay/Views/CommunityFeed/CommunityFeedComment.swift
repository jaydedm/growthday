import SwiftUI
import Kingfisher
import Amplify

struct CommunityFeedComment: View {
    var item: CommunityItem
    var lineLimit: Int?
    var body: some View {
        
        VStack(alignment: .leading)  {
            HStack(alignment: .center)  {
                Spacer()
                if let images = item.images {
                    ForEach(images.compactMap { $0 }.map { ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "", cdnId: $0.cdnId) }) { imageInput in
                        let aspectRatio = CGFloat(imageInput.width ?? 1) / CGFloat(imageInput.height ?? 1)
                        let itemHeight = 150 / aspectRatio
                        ImageViewer(
                            imageInput: imageInput,
                            height: itemHeight,
                            width: 150,
                            enableFullScreen: true,
                            showDeleteIcon: false,
                            onDelete: nil
                        )
                        .contentShape(Rectangle())
                        .padding(.bottom, 8)
                    }
                }
                Spacer()
            }
            if let content = item.content{
                if lineLimit  == nil{
                    RichTextReaderView(.constant(content))
                        .typography(.body)
                        .multilineTextAlignment(.leading)
                }else{
                    RichTextReaderView(.constant(content))
                        .typography(.body)
                        .multilineTextAlignment(.leading)
                        .lineLimit(lineLimit)
                }
            }
            
        }
    }
    
    
}

