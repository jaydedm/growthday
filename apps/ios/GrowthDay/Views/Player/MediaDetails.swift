import SwiftUI

struct MediaDetails: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @State var isShowingDescription = false
    @State var isShowingResources = false
    @State var richTextDescription: String = ""
    @State var isUpdating = false

    var hasResources: Bool {
        return !(player.currentItem?.resourceUrls.isEmpty ?? true)
    }
    
    var body: some View {
        if (viewState.isShowingDetails && player.currentItem?.entityType != .dailyfire) {
            ZStack(alignment: .topTrailing) {
                
                HStack {
                    VStack(alignment: .leading) {
                        if let title = player.currentItem?.title {
                            Text(title)
                                .typography(.heading4)
                        }
                        
                        if hasResources {
                            HStack {
                                RichTextReaderView($richTextDescription, foregroundColor: .textSecondary)
                                    .frame(height: 10)
                                    .truncationMode(.tail)
                                    .typography(.caption)
                                
                                Button("More") {
                                    isShowingDescription.toggle()
                                }
                                .typography(.caption)
                                .foregroundStyle(.textPrimary)
                            }
                            
                            Button(action: {
                                isShowingResources.toggle()
                            }) {
                                HStack(spacing: 4) {
                                    Text("Resources")
                                        .typography(.caption)
                                    Image(systemName: "arrow.down.circle")
                                }
                                .typography(.caption)
                                .foregroundStyle(.textPrimary)
                                .padding(8)
                                .background(.neutral200)
                                .clipShape(Capsule())
                            }
                            .buttonStyle(BorderlessButtonStyle())
                        }else{
                            RichTextReaderView($richTextDescription, foregroundColor: .textSecondary)
                                .frame(height: 20)
                                .truncationMode(.tail)
                                .typography(.caption)
                            
                            Button("Read More") {
                                isShowingDescription.toggle()
                            }
                            .typography(.caption)
                            .foregroundStyle(.textPrimary)
                        }
                    }
                    Spacer()
                }
                .padding()
            }
            
            .onAppear { updateRichTextDescription() }
            .onChange(of: player.currentItem?.description) { updateRichTextDescription() }
            .sheet(isPresented: $isShowingDescription) {
                VStack(alignment: .leading) {
                    Spacer()
                    Text("About")
                        .typography(.heading3)
                        .padding([.leading, .trailing], 16)
                        .padding([.top], 16)
                    
                    ScrollView {
                        RichTextReaderView($richTextDescription, foregroundColor: .textSecondary)
                            .typography(.caption)
                            .padding([.leading, .trailing], 16)
                    }
                }
                .presentationDetents([.height(viewState.detailsViewHeight)])
                .presentationBackgroundInteraction(.enabled)
                .presentationDragIndicator(.visible)
            }
            .sheet(isPresented: $isShowingResources) {
                VStack(alignment: .leading) {
                    Spacer()
                    Text("Resources")
                        .typography(.heading3)
                        .padding([.leading, .trailing], 16)
                        .padding([.top], 16)
                    
                    ScrollView {
                        VStack(alignment: .leading, spacing: 16) {
                            if let resourceUrls = player.currentItem?.resourceUrls {
                                ForEach(resourceUrls, id: \.self) { url in
                                    HStack {
                                        Image(systemName: "doc.text")
                                            .foregroundStyle(.textSecondary)
                                            .frame(width: 24, height: 24)
                                        
                                        VStack(alignment: .leading) {
                                            Text(FileUtils.getFileNameFromUrl(url: url))
                                                .typography(.caption)
                                                .lineLimit(1)
                                                .truncationMode(.tail)
                                                .foregroundStyle(.blue)
                                                .onTapGesture{
                                                    if let url = URL(string: url) {
                                                        UIApplication.shared.open(url)
                                                    }
                                                }
                                        }
                                        
                                        Spacer()
                                        
                                        Button {
                                            if let url = URL(string: url) {
                                                UIApplication.shared.open(url)
                                            }
                                        } label: {
                                            Image(systemName: "arrow.down.circle")
                                                .frame(width: 24, height: 24)
                                                .foregroundStyle(.textPrimary)
                                        }
                                    }
                                    .padding([.leading, .trailing], 16)
                                }
                            }
                        }
                    }
                    
                }
                .presentationDetents([.fraction(0.25)])
                .presentationBackgroundInteraction(.enabled)
                .presentationDragIndicator(.visible)
            }
        }
    }
    
    private func updateRichTextDescription() {
        if let description = player.currentItem?.description {
            richTextDescription = description
        }
    }
    
  
}
