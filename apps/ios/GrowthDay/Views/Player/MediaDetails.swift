import SwiftUI

struct MediaDetails: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @State var isShowingDescription = false
    @State var richTextDescription: String = ""
    @State var isUpdating = false


    var body: some View {
        if (viewState.isShowingDetails) {
            ZStack(alignment: .topTrailing) {

                if isCompleteCtaVisible {
                    Button(action: {
                        Task {
                            isUpdating = true
                            await player.progress.update(100.0)
                            isUpdating = false
                        }
                    }) {
                        Label("Mark Complete", systemImage: "checkmark")
                            .typography(.caption)
                    }
                    .buttonStyle(.inline, isDisabled: isUpdating)
                    .disabled(isUpdating)
                    .padding(8)
                }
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
                .padding(.top, isCompleteCtaVisible ? 32: 20)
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
    private var isCompleteCtaVisible: Bool {
        if let currentItem = player.currentItem,
           currentItem.mediaType == .text,
           let entityId = currentItem.entityId {
            return !player.progress.isCourseLessonComplete(id: entityId)
        }
        return false
    }
}
