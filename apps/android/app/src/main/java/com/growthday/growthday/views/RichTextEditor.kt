
import android.graphics.Color
import android.graphics.PorterDuff
import android.graphics.drawable.Drawable
import android.graphics.drawable.ShapeDrawable
import android.graphics.drawable.shapes.RectShape
import android.os.Build
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.widget.addTextChangedListener
import com.growthday.growthday.R
import org.wordpress.aztec.Aztec
import org.wordpress.aztec.AztecExceptionHandler
import org.wordpress.aztec.AztecText
import org.wordpress.aztec.ITextFormat
import org.wordpress.aztec.toolbar.AztecToolbar
import org.wordpress.aztec.toolbar.IAztecToolbarClickListener
import org.wordpress.aztec.toolbar.ToolbarAction
import org.wordpress.aztec.toolbar.ToolbarItems

@Composable
fun RichTextEditor(
    initialText: String,
    modifier: Modifier = Modifier,
    onTextChanged: (String) -> Unit,
    showToolbarAlways: Boolean = false,
    autoFocus: Boolean = false,
    autoBlur: Boolean = true,
) {
    var isTextSet by remember { mutableStateOf(false) }
    val keyboardState by keyboardAsState()
    val cursorColor = MaterialTheme.colorScheme.onBackground.toArgb()
    val toolbarBackgroundColor = MaterialTheme.colorScheme.background.toArgb()

    AndroidView(
        modifier = modifier,
        factory = { ctx ->
            val inflater = LayoutInflater.from(ctx)
            val view = inflater.inflate(R.layout.aztec_editor, null, false) as ViewGroup
            val visualEditor = view.findViewById<AztecText>(R.id.aztec)
            val toolbar = view.findViewById<AztecToolbar>(R.id.formatting_toolbar)

            setupToolbar(toolbar, toolbarBackgroundColor)
            setupVisualEditor(visualEditor, toolbar, initialText, isTextSet, onTextChanged, cursorColor, cursorColor, 12)

            isTextSet = true
            if (autoFocus) {
                visualEditor.requestFocus()
            }
            visualEditor.setFocusOnVisible(autoFocus)

            view
        },
        update = { view ->
            val visualEditor = view.findViewById<AztecText>(R.id.aztec)
            val toolbar = view.findViewById<AztecToolbar>(R.id.formatting_toolbar)
            toolbar.visibility = if (keyboardState == Keyboard.Opened || showToolbarAlways) View.VISIBLE else View.GONE

            if (autoBlur && keyboardState == Keyboard.Closed) {
                visualEditor.clearFocus()
            }

            if (initialText.isEmpty() && visualEditor.text.isNotEmpty()) {
                visualEditor.text.clear()  // Clear the editor content
            }
        }
    )
}

private fun setupToolbar(toolbar: AztecToolbar, backgroundColor: Int) {
    toolbar.enableMediaMode(false)
    toolbar.setBackgroundColor(backgroundColor)
    toolbar.setToolbarItems(ToolbarItems.BasicLayout(
        ToolbarAction.HEADING,
        ToolbarAction.BOLD,
        ToolbarAction.ITALIC,
        ToolbarAction.UNDERLINE,
        ToolbarAction.LINK,
        ToolbarAction.ORDERED_LIST,
        ToolbarAction.UNORDERED_LIST,
        ToolbarAction.HORIZONTAL_RULE
    ))
}

fun setupVisualEditor(
    visualEditor: AztecText,
    toolbar: AztecToolbar,
    initialText: String,
    isTextSet: Boolean,
    onTextChanged: (String) -> Unit,
    cursorColor: Int, // Color resource
    textColor: Int,
    cursorHeight: Int // Height in pixels
) {
    visualEditor.enableSamsungPredictiveBehaviorOverride()

    Aztec.with(visualEditor, toolbar, object : IAztecToolbarClickListener {
        override fun onToolbarCollapseButtonClicked() {}
        override fun onToolbarExpandButtonClicked() {}
        override fun onToolbarFormatButtonClicked(format: ITextFormat, isKeyboardShortcut: Boolean) {}
        override fun onToolbarHeadingButtonClicked() {}
        override fun onToolbarHtmlButtonClicked() {}
        override fun onToolbarListButtonClicked() {}
        override fun onToolbarMediaButtonClicked(): Boolean = false
    })

    visualEditor.setTextColor(textColor)

    visualEditor.enableCrashLogging(object : AztecExceptionHandler.ExceptionHandlerHelper {
        override fun shouldLog(ex: Throwable): Boolean = true
    })
    visualEditor.setCalypsoMode(false)

    if (!isTextSet) {
        visualEditor.fromHtml(initialText)
    }

    visualEditor.addTextChangedListener {
        onTextChanged(visualEditor.toPlainHtml())
    }

    // Change cursor color
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        visualEditor.textCursorDrawable = createCursorDrawable(cursorColor, cursorHeight)
    } else {
        setCursorDrawableColor(visualEditor, cursorColor)
    }
}

private fun createCursorDrawable(cursorColor: Int, cursorHeight: Int): ShapeDrawable {
    val shapeDrawable = ShapeDrawable(RectShape())
    shapeDrawable.intrinsicHeight = cursorHeight
    shapeDrawable.intrinsicWidth = 4
    shapeDrawable.paint.color = cursorColor
    return shapeDrawable
}

private fun setCursorDrawableColor(aztecText: AztecText, color: Int) {
    try {
        val fEditor = TextView::class.java.getDeclaredField("mEditor")
        fEditor.isAccessible = true
        val editor = fEditor.get(aztecText)

        val fCursorDrawable = editor.javaClass.getDeclaredField("mCursorDrawable")
        fCursorDrawable.isAccessible = true

        val drawables = fCursorDrawable.get(editor) as Array<Drawable>
        drawables.forEach { it.setColorFilter(color, PorterDuff.Mode.SRC_IN) }
    } catch (e: Exception) {
        e.printStackTrace()
    }
}
