import SwiftUI
import SwiftUIMasonry
import Kingfisher

struct JournalCard: View {
    @Binding var journal: Journal
    @Environment(ListJournalModel.self) var viewModel
    var showTypeChip = true
    var label: String? = nil
    var imageUrl: String? = nil
    private var questions: [String] {
        if let customPrompts = journal.customPrompts, !customPrompts.isEmpty {
            return customPrompts.compactMap { $0?.trimmingCharacters(in: .whitespaces) }
        }
        return journalPromptQuestions[journal.journalType] ?? []
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            headerView
            
            if showTypeChip {
                JournalPromptButton(journalType: journal.journalType, backgroundColor: .neutral50, isSelected: false, action: { _ in })
            }
            
            if let imageUrl, let label {
                JournalImagePrompt(label: label, imageUrl: imageUrl)
                    .padding(.vertical, 8)
            }
            
            JournalResponseListView(
                questions: questions,
                responses: journal.responses?.compactMap { $0
                } ?? [],
                lineLimit: 4,
                hideEmpty: true,
                showQuestion: label == nil)
            JournalImageGalleryView(journal: $journal, enableFullScreen: false, showAddImage: false)
        }
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .padding(.horizontal)
        .padding(.vertical, 4)
        .foregroundColor(.primary)
    }


    private var headerView: some View {
        HStack {
            Text(journal.formattedDate)
                .typography(.caption)
                .foregroundColor(.gray)
            Spacer()
            Image(systemName: "chevron.right")
                .foregroundColor(.gray)
        }
    }
}

struct JournalImageGalleryView: View {
    @Binding var journal: Journal
    var enableFullScreen: Bool
    var showAddImage: Bool
    var viewModel: ListJournalModel?

    var body: some View {
        VMasonry(columns: 2) {
            if let images = journal.images {
                ForEach(images.compactMap { $0 }.map { ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key) }) { imageInput in
                    let aspectRatio = CGFloat(imageInput.width ?? 1) / CGFloat(imageInput.height ?? 1)
                    let itemHeight = 150 / aspectRatio
                    ImageViewer(
                        imageInput: imageInput,
                        height: itemHeight,
                        width: 150,
                        enableFullScreen: enableFullScreen
                    ) { imageInput in
                        if let index = journal.images?.firstIndex(where: { $0?.s3Key == imageInput.URL }) {
                            Task {
                                journal.images?.remove(at: index)
                                await viewModel?.update(journal: journal) // Update if viewModel is provided
                            }
                        }
                    }
                }
            }
            if showAddImage && journal.allowedImageCount > 0 {
                ZStack(alignment: .center) {
                    ImagePicker(
                        onChange: { inputs in
                            if inputs.count > 0{
                                let newImages = inputs.map { input in
                                    JournalImage(height: input.height, width: input.width, s3Key: input.URL)
                                }
                                Task {
                                    journal.images?.append(contentsOf: newImages)
                                    await viewModel?.update(journal: journal)                                    
                                }
                            }
                        },
                        featureName: "journal",
                        access: .private,
                        maxSelectionCount: journal.allowedImageCount
                    ).padding()
                }
                .frame(width: 150, height: 150)
                .background(.backgroundSecondary)
                .cornerRadius(8)

            }
        }
    }
}



struct JournalResponseListView: View {
    var questions: [String]
    var responses: [String]
    var lineLimit: Int? = nil
    var hideEmpty: Bool = false
    var onResponseTap: () -> Void = {}
    var showQuestion: Bool = true
    
    var body: some View {
        ForEach(questions.indices, id: \.self) { index in
            if !(hideEmpty && (responses[safe: index] ?? "").isEmpty) {
                VStack(alignment: .leading, spacing: 5) {
                    if showQuestion && !questions[index].isEmpty {
                        Text(questions[index])
                            .typography(.subHeading2)
                            .padding(.bottom, 2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    RichTextReaderView(Binding(
                        get: { responses[safe: index] ?? "" },
                        set: { _ in }
                    ))
                        .typography(.body)
                        .lineLimit(lineLimit)
                        .multilineTextAlignment(.leading)
                        .onTapGesture {
                            onResponseTap()
                        }
                }
                .padding(.vertical, 2)
            }
        }
    }
}
