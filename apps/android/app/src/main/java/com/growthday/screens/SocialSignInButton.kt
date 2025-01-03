import android.app.Activity
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthProvider
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.launch

@Composable
fun SocialSignInButton(
    authProvider: AuthProvider,
    iconId: Int,
    buttonTextId: Int,
    elementId: String
) {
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
                            name = buttonText,
                            parentId = Screen.Welcome.eventName
                        )
                    )
                } else {
                    error.message?.let {
                        if (it.contains("ACCOUNT_EXISTS_ERROR")) {
                            Toast.makeText(
                                context,
                                context.getString(R.string.account_already_exists),
                                Toast.LENGTH_SHORT
                            ).show()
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
            .height(52.dp)
            .fillMaxWidth()
            .border(1.dp, Color.White, RoundedCornerShape(40.dp))
            .clip(RoundedCornerShape(40.dp))
            .background(Color.White.copy(alpha = 0.2f)),
        colors = ButtonDefaults.buttonColors(
            containerColor = Color.Transparent,
            contentColor = Color.White
        )
    ) {
        Icon(
            imageVector = ImageVector.vectorResource(iconId),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(20.dp)
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            text = buttonText,
            style = typography(TextVariant.ButtonSmall),
            color = Color.White
        )
    }
}

@Composable
fun EmailButton(navigateToSignUp: () -> Unit) {
    Button(
        onClick = { navigateToSignUp() },
        modifier = Modifier
            .height(52.dp)
            .fillMaxWidth()
            .border(1.dp, Color.White, RoundedCornerShape(40.dp))
            .clip(RoundedCornerShape(40.dp))
            .background(Color.White.copy(alpha = 0.2f)),
        colors = ButtonDefaults.buttonColors(
            containerColor = Color.Transparent,
            contentColor = Color.White
        )
    ) {
        Icon(
            imageVector = Icons.Outlined.Email,
            contentDescription = null,
            tint = Color.White,
            modifier = Modifier.size(20.dp)
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            text = "Continue with Email",
            style = typography(TextVariant.ButtonSmall),
            color = Color.White
        )
    }
}
