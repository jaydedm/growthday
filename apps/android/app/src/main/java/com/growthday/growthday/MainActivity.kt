package com.growthday.growthday

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.pm.ActivityInfo
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Modifier
import androidx.lifecycle.lifecycleScope
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.AppNavigator
import com.growthday.growthday.styles.GrowthDayTheme
import com.growthday.growthday.utils.CustomOrientationListener
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    private val authSession: AuthSessionModel = AuthSessionModel()
    private lateinit var orientationListener: CustomOrientationListener
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge() // TODO: Determine how to change color of system bar icons to white
        super.onCreate(savedInstanceState)
        orientationListener = CustomOrientationListener(this)

        /** Fetch user's auth session, set in state, then compose app content */
        lifecycleScope.launch {
            setContent {
                GrowthDayTheme {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = MaterialTheme.colorScheme.background
                    ) {
                        CompositionLocalProvider(
                            LocalAuthSession provides authSession,
                        ) {
                            AppNavigator()
                        }
                    }
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        orientationListener.enable()
    }

    override fun onPause() {
        super.onPause()
        orientationListener.disable()
    }
}

val LocalAuthSession =
    compositionLocalOf<AuthSessionModel> { error("No AuthSessionModel provided") }

// Exposes current activity via application context
fun Context.getActivity(): Activity? {
    var context = this
    while (context is ContextWrapper) {
        if (context is Activity) {
            return context
        }
        context = context.baseContext
    }
    return null
}
