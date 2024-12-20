import SwiftUI

struct OrientationLockModifier: ViewModifier {
    @Environment(MediaPlayerModel.self) private var player
    
    func body(content: Content) -> some View {
        content
            .onAppear {
                updateOrientationLock()
            }
            .onChange(of: player.mode) {
                updateOrientationLock()
            }
    }
    
    private func updateOrientationLock() {
        let isRotationAllowed = player.mode == .portrait ||
                           player.mode == .portraitFocused ||
                           player.mode == .landscapeFocused
        
        if isRotationAllowed {
            AppDelegate.orientationLock = .all
        } else {
            AppDelegate.orientationLock = .portrait
        }
        
        DispatchQueue.main.async {
            UINavigationController.attemptRotationToDeviceOrientation()
        }
    }
}

extension View {
    func orientationLock() -> some View {
        self.modifier(OrientationLockModifier())
    }
} 
