import Foundation
import SwiftUI

/// Retrieves the key window of the active UIWindowScene in the application.
///
/// This function attempts to find the key window by:
/// 1. Filtering for the active scene
/// 2. Casting to UIWindowScene
/// 3. Accessing the windows of the first matching scene
/// 4. Filtering for the key window
///
/// - Returns: The key `UIWindow` of the active scene, or `nil` if not found.
///
/// - Note: This method is designed for iOS 13 and later, which introduced multiple
///   window scenes.
///
/// - Warning: This method assumes there is only one active scene with a key window.
///   Additional logic may be required for more complex multi-scene/window scenarios
///
/// - SeeAlso: `UIApplication.shared.connectedScenes`
/// - SeeAlso: `UIWindowScene`
func getKeyWindow() -> UIWindow? {
    return UIApplication.shared.connectedScenes
        .filter { $0.activationState == .foregroundActive }
        .compactMap { $0 as? UIWindowScene }
        .first?.windows
        .filter { $0.isKeyWindow }
        .first
}
