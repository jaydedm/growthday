import SwiftUI
import Amplify
import AVKit
import SwiftData

@Observable
class MediaPlayerModel {
    var AVPlayerInstance = AVQueuePlayer()
    var currentItem: CurrentItem?
    var isPlaying = false
    var mode: PlayerMode = .hidden
    var currentPosition = Double(0)
    var orientation: UIDeviceOrientation = UIDevice.current.orientation
    var currentItemObservation: NSKeyValueObservation?
    var currentItemStatusObservation: NSKeyValueObservation?
    var intervalObservation: Any?
    var progress = Progress()
    var viewHeartbeat = ViewerHeartbeat()
    var playNBrick = PlayNBrickModel()
    var speed: Float = 1.0
    var errorMessage: String = ""
    private var retryCount = 0
    private let maxRetries = 3
    var isRestart = false

    @MainActor
    func onAppear(_ context: ModelContext) {
        addCurrentItemObserver()
        addCurrentItemStatusObserver()
        initializeAudioSession()
        addErrorObserver()
        addEndTimeObserver()
        playNBrick.configure(self, context: context)
    }

    deinit {
        currentItemObservation?.invalidate()
        currentItemStatusObservation?.invalidate()
        NotificationCenter.default.removeObserver(self)
    }
    func addErrorObserver() {
        NotificationCenter.default.addObserver(self,
                                               selector: #selector(handlePlaybackError(notification:)),
                                               name: .AVPlayerItemFailedToPlayToEndTime,
                                               object: AVPlayerInstance.currentItem)
    }

    @MainActor
    @objc private func handlePlaybackError(notification: Notification) {
        guard retryCount < maxRetries else {
               errorMessage = "Playback failed."
               return
           }

       retryCount += 1
       errorMessage = "Error occurred. Retrying playback..."

       let delay: TimeInterval = TimeInterval(5 * retryCount)

       DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak self] in
           self?.recoverPlayback()
       }
    }

    private func recoverPlayback() {
        guard let currentItem = AVPlayerInstance.currentItem else { return }
        let currentTime = currentItem.currentTime()

        // Try to reload and resume from the current time
        AVPlayerInstance.replaceCurrentItem(with: currentItem)
        AVPlayerInstance.seek(to: currentTime) { [weak self] _ in
            self?.AVPlayerInstance.play()
            self?.isPlaying = true
            self?.retryCount = 0  // Reset retry count if successful
        }
    }

   @MainActor
   private func addEndTimeObserver() {
       NotificationCenter.default.addObserver(
           self,
           selector: #selector(handlePlaybackDidFinish(notification:)),
           name: .AVPlayerItemDidPlayToEndTime,
           object: nil
       )
   }

    @MainActor
    @objc private func handlePlaybackDidFinish(notification: Notification) {
        guard let currentItem = AVPlayerInstance.currentItem else { return }
        pause()
        AVPlayerInstance.seek(to: CMTime.zero) { [weak self] _ in
            self?.isRestart = true
            self?.AVPlayerInstance.replaceCurrentItem(with: currentItem)
        }
    }



    var playbackSpeed: Binding<Float> {
        Binding(
            get: {
               return self.speed
            },
            set: { newRate in
                self.AVPlayerInstance.rate = newRate
                self.speed = newRate
            })
    }

    var localSliderPosition: Double = 0
    var isEditing: Bool = false

    var sliderPosition: Binding<Double> {
        Binding(
            get: {
                if self.isEditing {
                    self.localSliderPosition
                } else {
                    self.AVPlayerInstance.currentTime().seconds
                }
            },
            set: { time in
                self.localSliderPosition = time
            }
        )
    }

    @MainActor
    func play() {
        if mode == .bricked {
            return
        }
        AVPlayerInstance.play()
        self.AVPlayerInstance.rate = speed
        isPlaying = true
        addPlaybackIntervalObserver()
    }

    @MainActor
    func pause() {
        AVPlayerInstance.pause()
        isPlaying = false
        if let token = intervalObservation {
            AVPlayerInstance.removeTimeObserver(token)
            intervalObservation = nil
        }
    }

    func seekForward(seconds: Double = 15) {
        let currentTime = AVPlayerInstance.currentTime()
        let seekTime = CMTimeMakeWithSeconds(seconds, preferredTimescale: currentTime.timescale)
        let newPosition = CMTimeAdd(currentTime, seekTime)
        AVPlayerInstance.seek(to: newPosition) {_ in
            self.updateNowPlayingInfo()
        }
    }

    func seekBackward(seconds: Double = 15) {
        let currentTime = AVPlayerInstance.currentTime()
        let seekTime = CMTimeMakeWithSeconds(seconds, preferredTimescale: currentTime.timescale)
        let newPosition = CMTimeSubtract(currentTime, seekTime)
        AVPlayerInstance.seek(to: newPosition) {_ in
            self.updateNowPlayingInfo()
        }
    }

    func currentTimeInSeconds() -> Double  {
        return AVPlayerInstance.currentTime().seconds
    }

    @MainActor
    func togglePlayPause() {
        if isPlaying {
            pause()
        } else {
            play()
        }
    }

    @MainActor
    func add(_ playerItems: [AVPlayerItem?], playerMode: PlayerMode = .portrait, autoPlay: Bool = true) {
        if playerItems.isEmpty { return }
        Task {
            errorMessage = ""
            retryCount = 0
            AVPlayerInstance.removeAllItems()
            playerItems.forEach { AVPlayerInstance.insert($0!, after: nil )}
            self.mode = playerMode
            speed = 1.0

          if autoPlay {
              self.play()
          } else {
              self.pause()
          }
        }
    }

    @MainActor
    func reset() {
        AVPlayerInstance.removeAllItems()
        mode = .hidden
        isPlaying = false
        currentItem = nil
        errorMessage = ""
        retryCount = 0
    }

    /// Reads the Start Time from metadata. Defaults to 0.
    private func getAVPlayerItemStartTime(item: AVPlayerItem) async -> CMTime {
        let playbackPercentageItems = await item.externalMetadata.filter { $0.key as? String == "playbackPercentage" }
        guard let playbackPercentageValue = try? await playbackPercentageItems.first?.load(.value) as? Double else { return CMTime(seconds: 0, preferredTimescale: 600) }
        let seekTime = item.duration.seconds * (playbackPercentageValue / 100.0)
        return CMTime(seconds: seekTime, preferredTimescale: 600)
    }

    /// Listen to `currentItem` status changes. Responsible for seeking to last progress on `currentItem` before playing.
    private func addCurrentItemStatusObserver() {
        self.currentItemStatusObservation = AVPlayerInstance.observe(\.currentItem?.status, options: [.new]) {player, status in
            if player.currentItem?.status == .readyToPlay,
               let currentItem = player.currentItem,
               let duration = player.currentItem?.duration {
                guard duration.isValid && duration.isNumeric && duration.seconds.isFinite else { return }

                self.createNowPlayingInfo()
                self.setUpRemoteTransportControls()

                Task {
                    if !self.isRestart{
                        let time = await self.getAVPlayerItemStartTime(item: currentItem)
                        await self.AVPlayerInstance.seek(to: time)
                    }
                }
            }
        }
    }

    /// Update the `currentItem` when it changes in the player
    private func addCurrentItemObserver() {
        self.currentItemObservation = AVPlayerInstance.observe(\.currentItem, options: [.new]) {item, change in
            DispatchQueue.main.async {
                guard let newItem = change.newValue as? AVPlayerItem else { return }
                Task {
                    let currentItem = await CurrentItem.create(playerItem: newItem)
                    self.currentItem = currentItem
                    if self.currentItem?.liveState == EntityLiveState.live.rawValue {
                        await self.viewHeartbeat.startHeartbeat(for: newItem)
                    } else {
                        await self.progress.create(newItem)
                        if self.currentItem?.mediaType == .text,
                           let entityId = self.currentItem?.entityId,
                           !self.progress.isCourseLessonComplete(id: entityId) {
                            await self.progress.update(100.0)
                        }
                    }
                }
            }
        }
    }

    /// Callback fired each second while player is playing.
    /// Used to update the current time in the `MediaPlayerView`
    /// Used to update progress every 15 seconds
    private func addPlaybackIntervalObserver() {
        let interval = CMTime(seconds: 1, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        intervalObservation = AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            // do not play media in-case of text media
            DispatchQueue.main.async {
                Task {
                    if self.currentItem?.mediaType == .text {
                        self.pause()
                        return
                    }
                    self.currentPosition = time.seconds

                    if self.currentItem?.liveState == EntityLiveState.live.rawValue{
                        /// Update heartbeat every 30 seconds
                        guard Int(time.seconds) % 30 == 0 && Int(time.seconds) > 0 else { return }
                        Task {
                            await self.viewHeartbeat.updateHeartbeat()
                        }
                    } else {
                        guard let duration = self.AVPlayerInstance.currentItem?.duration, duration.seconds.isFinite else { return }
                        self.currentItem?.duration = duration.seconds
                        /// Update progress every 15 seconds
                        guard Int(time.seconds) % 15 == 0 && Int(time.seconds) > 0 else { return }
                        guard let duration = self.currentItem?.duration else { return }

                        let progressPercentage = (time.seconds / duration) * 100
                        await self.progress.update(progressPercentage)
                    }
                }
            }
        }
    }

    /// Init audio session with configuration to handle background playback
    @MainActor
    private func initializeAudioSession() {
        do {
            try AVAudioSession.sharedInstance().setCategory(
                .playback,
                mode: .moviePlayback,
                options: [.allowAirPlay, .allowBluetooth]
            )
            try AVAudioSession.sharedInstance().setActive(true)
        } catch {
            print("Failed to configure audio session: \(error)")
        }
    }
}

@Observable
class CurrentItem {
    var title: String? = nil
    var description: String? = nil
    var duration = Double(1)
    var shareUrl: String? = nil
    var entityId: String? = nil
    var entityType: EntityType? = nil
    var mediaType: AVMediaType = .video
    var liveState: String? = nil
    var image: String? = nil
    var resourceUrls: [String] = []

    /// Empty initializer
    @MainActor
    init() {
    }

    /// Asynchronous factory method to create a CurrentItem instance with all properties set
    @MainActor
    static func create(playerItem: AVPlayerItem) async -> CurrentItem {
        let currentItem = CurrentItem()
        do {
            let metadata = playerItem.externalMetadata

            let titleItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierTitle)
            let descriptionItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierDescription)
            let sharingItems = metadata.filter { $0.key as? String == "shareUrl" }
            let idItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierAssetIdentifier)
            let entityTypeItems =  AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierType)
            let artworkMetadataItem =  AVMetadataItem.metadataItems(
              from: metadata,
              filteredByIdentifier: .commonIdentifierArtwork
            )
            let mediaTypeItems = metadata.filter { $0.key as? String == "mediaType" }
            let liveStateItems = metadata.filter { $0.key as? String == "liveState" }
            let resourceUrlsItems = metadata.filter { $0.key as? String == "resourceUrls" }

            if let title = try await titleItems.first?.load(.value) as? String { currentItem.title = title }
            if let description = try await descriptionItems.first?.load(.value) as? String { currentItem.description = description }
            if let image = try await artworkMetadataItem.first?.load(.value) as? String {
              currentItem.image = image
            }
            if let shareUrl = try await sharingItems.first?.load(.stringValue) { currentItem.shareUrl = shareUrl }
            if let id = try await idItems.first?.load(.value) as? String { currentItem.entityId = id }
            if let entityType = try await entityTypeItems.first?.load(.value) { currentItem.entityType =  EntityType(rawValue: entityType as! String) }
            if let liveState = try await liveStateItems.first?.load(.stringValue) { currentItem.liveState = liveState }

            currentItem.mediaType = playerItem.tracks.first?.assetTrack?.mediaType ?? .video

            if let mediaType = try await mediaTypeItems.first?.load(.value) { currentItem.mediaType =  AVMediaType(rawValue: mediaType as! String) }

            if let resourceUrlsValue = try await resourceUrlsItems.first?.load(.value) as? String {
                currentItem.resourceUrls = resourceUrlsValue
                    .split(separator: ",")
                    .compactMap {
                        let trimmed = $0.trimmingCharacters(in: .whitespacesAndNewlines)
                        return URL(string: trimmed) != nil ? trimmed : nil
                    }
            }

        } catch {
            print("Error loading metadata: \(error)")
        }
        return currentItem
    }
}

enum PlayerMode {
    case portrait
    case portraitFocused
    case landscapeFocused
    case minimized
    case bricked
    case hidden
}

