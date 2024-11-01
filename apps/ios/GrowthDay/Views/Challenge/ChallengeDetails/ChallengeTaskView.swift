import SwiftUI
import Kingfisher

struct ChallengeTaskView: View {
    var challengeTask: ChallengeTask
    var taskIndex: Int
    var day: ChallengeDay
    var taskProgress: ChallengeTaskProgress?
    @Environment(ChallengeViewModel.self) var viewModel
    @Environment(MediaPlayerModel.self) private var player

    @State private var playbackMedia: PlaybackMedia?
    @State private var isLoading = false
    let width = UIScreen.main.bounds.width - 32

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            taskHeader
            taskDescription
            playbackImage
            bannerImage
            taskTypeSpecificContent
        }
        .task {
            playbackMedia = await challengeTask.getPlaybackMedia()
        }
        .padding(.vertical)
        .background(Color(.systemBackground))
    }

    @ViewBuilder
    private var taskHeader: some View {
        HStack {
            Text("Task \(taskIndex + 1)")
                .typography(.caption)
                .foregroundColor(.secondary)

            Spacer()

            if challengeTask.entityType != .challengeTaskJournal {
                completeButton
            }
        }

        HStack {
            if isLoading {
                ProgressView().padding(.trailing, 4)
            } else {
                completionStatusIcon
            }
            Text(challengeTask.title).typography(.subHeading2)
        }
    }

    @ViewBuilder
    private var completeButton: some View {
        let title = taskProgress?.completeTime == nil ? "Mark Complete" : "Completed"
        let action = taskProgress?.completeTime == nil ? handleCompleteClick : handleUncompleteClick
        let isDisabled = isLoading || (taskProgress?.completeTime != nil && (viewModel.challengeProgress?.isComplete ?? false))

        Button(action: action) {
            Label(title, systemImage: "checkmark")
                .typography(.caption)
        }
        .buttonStyle(.inline, isDisabled: isDisabled)
        .disabled(isDisabled)
    }

    @ViewBuilder
    private var completionStatusIcon: some View {
        let isComplete = taskProgress?.completeTime != nil
        Image(systemName: isComplete ? "checkmark.circle.fill" : "checkmark.circle")
            .foregroundColor(isComplete ? .green : .gray)
            .font(.system(size: 20))
            .onTapGesture {
                if challengeTask.entityType == .challengeTaskJournal { return }
                guard !(viewModel.challengeProgress?.isComplete ?? false) else { return }
                isComplete ? handleUncompleteClick() : handleCompleteClick()
            }
    }

    @ViewBuilder
    private var taskDescription: some View {
        if let description = challengeTask.description {
            RichTextReaderView(Binding(get: { description }, set: { _ in }))
        }
    }

    @ViewBuilder
    private var playbackImage: some View {
        switch challengeTask.mediaAsset?.assetType {
        case .audioUrl:
            Button(action: {
                Task {
                    await challengeTask.action(
                        context: SearchContext(player: player),
                        challengeId: viewModel.challenge?.id,
                        playbackMedia: playbackMedia
                    )
                }
            }){
                HStack {
                    Image(systemName: "waveform")
                    Text("Play")
                }
            }
        case .videoUrl, .wistiaId:
            ZStack {
                KFImage(URL(string: playbackMedia?.poster ?? ""))
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .cornerRadius(8)
                    .padding(.vertical, 8)
                Image(systemName: "play.circle.fill")
                    .font(.system(size: 60))
                    .foregroundColor(.white)
                    .shadow(radius: 10)
            }
            .onTapGesture {
                Task {
                    await challengeTask.action(
                        context: SearchContext(player: player),
                        challengeId: viewModel.challenge?.id,
                        playbackMedia: playbackMedia
                    )
                }
            }
        default:
            EmptyView()
        }
    }

    @ViewBuilder
    private var bannerImage: some View {
        if let imageUrl = challengeTask.bannerImage?.url {
            KFImage(URL(string: imageUrl))
                .resizable()
                .aspectRatio(contentMode: .fit)
                .cornerRadius(8)
                .padding(.vertical, 8)
        }
    }

    @ViewBuilder
    private var taskTypeSpecificContent: some View {
        if challengeTask.entityType == .challengeTaskJournal,
           let challengeId = viewModel.challenge?.id,
           let dayId = day.id,
           let progressId = viewModel.challengeProgress?.id {
            
            let parentId = "\(challengeId)#\(dayId)#\(challengeTask.id)#\(progressId)"
            
            ChallengeJournalTask(
                parentId: parentId,
                question: challengeTask.description,
                isReadOnly: viewModel.challengeProgress?.isComplete ?? false
            ) {
                handleCompleteClick()
            }
        } else if challengeTask.entityType == .challengeTaskShare {
            Button(action: shareChallengeLink) {
                Text("Share")
            }.buttonStyle(.primary)
        }
    }

    private func handleCompleteClick() {
        isLoading = true
        Task {
            await viewModel.completeChallengeTask(dayId: day.id ?? "", taskId: challengeTask.id)
            isLoading = false
        }
    }

    private func handleUncompleteClick() {
        isLoading = true
        Task {
            await viewModel.uncompleteChallengeTask(dayId: day.id ?? "", taskId: challengeTask.id)
            isLoading = false
        }
    }

    private func shareChallengeLink() {
        let url = URL(string: viewModel.challenge?.shareUrl ?? ShareUrls.challenge)!
        let activityViewController = UIActivityViewController(activityItems: [url], applicationActivities: nil)

        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let rootViewController = windowScene.windows.first?.rootViewController {
            rootViewController.present(activityViewController, animated: true, completion: nil)
        }

        if taskProgress?.completeTime == nil {
            handleCompleteClick()
        }
    }
}
