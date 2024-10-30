import SwiftUI
import Kingfisher

struct ChallengeTaskView: View {
    var task: ChallengeTask
    var taskIndex: Int
    var day: ChallengeDay
    var taskProgress: ChallengeTaskProgress?
    @Environment(ChallengeViewModel.self) var viewModel
    @Environment(MediaPlayerModel.self) private var player

    @State private var isLoading = false
    @State private var playbackContent: PlaybackMedia?
    @State private var isPlaybackImageLoading = false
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
            await loadPlaybackContent()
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

            if task.entityType != .challengeTaskJournal {
                completeButton
            }
        }

        HStack {
            if isLoading {
                ProgressView().padding(.trailing, 4)
            } else {
                completionStatusIcon
            }
            Text(task.title).typography(.subHeading2)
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
                if task.entityType == .challengeTaskJournal { return }
                guard !(viewModel.challengeProgress?.isComplete ?? false) else { return }
                isComplete ? handleUncompleteClick() : handleCompleteClick()
            }
    }

    @ViewBuilder
    private var taskDescription: some View {
        if let description = task.description {
            RichTextReaderView(Binding(get: { description }, set: { _ in }))
        }
    }

    @ViewBuilder
    private var playbackImage: some View {
            if let imageUrl = playbackContent?.poster {
                ZStack {
                    KFImage(URL(string: imageUrl))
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
                        await task.action(context: SearchContext(player: player),  challengeId: viewModel.challenge?.id, mediaUrl: playbackContent?.src )
                    }
                }
            } else if isPlaybackImageLoading {
                SkeletonView(color: .neutral200)
                    .frame(width: width, height: width * 0.5625)
                    .cornerRadius(8)
                    .padding(.vertical, 8)
            } else if playbackContent != nil {
                Button(action: {
                    Task {
                        await task.action(context: SearchContext(player: player),  challengeId: viewModel.challenge?.id, mediaUrl: playbackContent?.src )
                    }
                }){
                    HStack {
                        Image(systemName: "waveform")
                        Text("Play")
                    }
                }
            }
    }

    @ViewBuilder
    private var bannerImage: some View {
        if let imageUrl = task.bannerImage?.url {
            KFImage(URL(string: imageUrl))
                .resizable()
                .aspectRatio(contentMode: .fit)
                .cornerRadius(8)
                .padding(.vertical, 8)
        }
    }

    @ViewBuilder
    private var taskTypeSpecificContent: some View {
        if task.entityType == .challengeTaskJournal,
           let challengeId = viewModel.challenge?.id,
           let dayId = day.id,
           let progressId = viewModel.challengeProgress?.id {
            
            let parentId = "\(challengeId)#\(dayId)#\(task.id)#\(progressId)"
            
            ChallengeJournalTask(
                parentId: parentId,
                question: task.description,
                isReadOnly: viewModel.challengeProgress?.isComplete ?? false
            ) {
                handleCompleteClick()
            }
        } else if task.entityType == .challengeTaskShare {
            Button(action: shareChallengeLink) {
                Text("Share")
            }.buttonStyle(.primary)
        }
    }

    private func handleCompleteClick() {
        isLoading = true
        Task {
            await viewModel.completeChallengeTask(dayId: day.id ?? "", taskId: task.id)
            isLoading = false
        }
    }

    private func handleUncompleteClick() {
        isLoading = true
        Task {
            await viewModel.uncompleteChallengeTask(dayId: day.id ?? "", taskId: task.id)
            isLoading = false
        }
    }

    private func loadPlaybackContent() async {
        if let asset = task.assets?.items.first(where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }){
            isPlaybackImageLoading = true
            if let playbackContents = await GrowthDayAPI.query(request: .getPlaybackMedia(locator: asset.locator, assetType: asset.assetType)) {
                playbackContent = playbackContents
            }
            isPlaybackImageLoading = false
            
        } else if let asset = task.assets?.items.first(where: { $0.assetType == .audioUrl  }){
            playbackContent = PlaybackMedia(src: asset.locator)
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
