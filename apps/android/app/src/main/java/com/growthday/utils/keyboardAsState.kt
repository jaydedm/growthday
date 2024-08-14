import android.graphics.Rect
import android.view.ViewTreeObserver
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalView

// Enum to represent the state of the keyboard
internal enum class Keyboard {
    Opened, Closed
}

@Composable
internal fun keyboardAsState(): State<Keyboard> {
    // Remember the current state of the keyboard (opened or closed)
    val keyboardState = remember { mutableStateOf(Keyboard.Closed) }
    // Get the current view
    val view = LocalView.current

    // Use DisposableEffect to add and remove the global layout listener
    DisposableEffect(view) {
        // Listener to detect changes in the global layout
        val onGlobalListener = ViewTreeObserver.OnGlobalLayoutListener {
            // Rect to hold the visible display frame of the window
            val rect = Rect()
            // Get the visible display frame of the window
            view.getWindowVisibleDisplayFrame(rect)
            // Get the height of the screen
            val screenHeight = view.rootView.height
            // Calculate the height of the keyboard
            val keypadHeight = screenHeight - rect.bottom
            // Update the keyboard state based on the height of the keyboard
            keyboardState.value = if (keypadHeight > screenHeight * 0.15) {
                Keyboard.Opened
            } else {
                Keyboard.Closed
            }
        }
        // Add the global layout listener to the view
        view.viewTreeObserver.addOnGlobalLayoutListener(onGlobalListener)

        // Clean up by removing the global layout listener when the composable is disposed
        onDispose {
            view.viewTreeObserver.removeOnGlobalLayoutListener(onGlobalListener)
        }
    }

    // Return the current state of the keyboard
    return keyboardState
}
