import SwiftUI

struct MediaDetails: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @State var isShowingDescription = false
    @State var richTextDescription: String = ""
    @State var isUpdating = false


    var body: some View {
        if (viewState.isShowingDetails && player.currentItem?.entityType != .dailyfire) {
            ZStack(alignment: .topTrailing) {
            
                HStack {
                    VStack(alignment: .leading) {
                        if let title = player.currentItem?.title {
                            Text(title)
                                .typography(.heading4)
                        }

                        if player.currentItem?.mediaType != .text {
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
                .padding([.leading, .trailing], 16)
                .padding(.bottom, 20)
                .padding(.top, 20)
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
        }
    }

    private func updateRichTextDescription() {
        if let description = player.currentItem?.description {
            richTextDescription = description
        }
    }
   
}
