import Combine
import Foundation

// DebounceText: A class that debounces a text input and publishes the debounced text.
public final class DebounceText: ObservableObject {
    @Published var text: String = ""
    @Published var debouncedText: String = ""
    private var bag = Set<AnyCancellable>()

    // Initializes the DebounceText with a specified debounce time interval.
    public init(dueTime: TimeInterval = 1.0) {
        $text
            .removeDuplicates() // Remove duplicate consecutive values.
            .debounce(for: .seconds(dueTime), scheduler: DispatchQueue.main) // Apply debounce with the specified time interval.
            .sink(receiveValue: { [weak self] value in
                self?.debouncedText = value // Update debouncedText with the debounced value.
            })
            .store(in: &bag) // Store the cancellable in the set.
    }
}
