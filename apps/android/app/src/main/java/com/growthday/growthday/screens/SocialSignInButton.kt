import android.app.Activity
import android.widget.Toast
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthProvider
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

@Composable
fun SocialSignInButton(authProvider: AuthProvider, iconId: Int, buttonTextId: Int, elementId: String) {
    val scope = rememberCoroutineScope()
    val buttonText = stringResource(buttonTextId)
    val authSession: AuthSessionModel = LocalAuthSession.current
    val context = LocalContext.current
    val activity = context as? Activity

    fun handleSocialSignInClick() {
        if (activity != null) {
            scope.launch {
                val error = authSession.socialSignIn(authProvider, activity)
                if (error == null) {
                    AnalyticsService.track(
                        Click(
                            elementId = elementId,
                            type = ElementType.BUTTON,
                            name = buttonText
                        )
                    )
                } else {
                    error.message?.let {
                        if (it.contains("ACCOUNT_EXISTS_ERROR")) {
                            Toast.makeText(context, context.getString(R.string.account_already_exists), Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            }
        } else {
            println("Activity is null")
        }
    }

    Button(
        onClick = { handleSocialSignInClick() },
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth(),
        type = ButtonType.Secondary
    ) {
        Icon(
            imageVector = ImageVector.vectorResource(iconId),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(24.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = buttonText,
            style = typography(TextVariant.ButtonSmall),
            color = MaterialTheme.colorScheme.onBackground
        )
    }
}
