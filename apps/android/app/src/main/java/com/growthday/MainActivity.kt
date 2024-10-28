package com.growthday

import android.app.Activity
import android.content.ComponentName
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Modifier
import androidx.lifecycle.lifecycleScope
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.MoreExecutors
import com.growthday.models.AuthSessionModel
import com.growthday.models.mediaPlayer.CastPlayerViewModel
import com.growthday.models.mediaPlayer.ExoPlayerViewModel
import com.growthday.navigation.AppNavigator
import com.growthday.services.BranchService
import com.growthday.services.MediaPlayerService
import com.growthday.styles.GrowthDayTheme
import com.growthday.utils.CustomOrientationListener
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class MainActivity : AppCompatActivity() {
    private val authSession: AuthSessionModel = AuthSessionModel()
    private lateinit var orientationListener: CustomOrientationListener
    private val exoPlayerViewModel: ExoPlayerViewModel by viewModels()
    private val castPlayerViewModel: CastPlayerViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge() // TODO: Determine how to change color of system bar icons to white
        super.onCreate(savedInstanceState)
        orientationListener = CustomOrientationListener(this)

        // Create the mediaController and attach it to the MediaPlayerViewModel
        val mediaSessionToken =
            SessionToken(
                this.applicationContext,
                ComponentName(
                    this.applicationContext,
                    MediaPlayerService::class.java
                )
            )
        val mediaControllerFuture =
            MediaController.Builder(applicationContext, mediaSessionToken).buildAsync()
        mediaControllerFuture.addListener({
            val mediaController = mediaControllerFuture.get()
            exoPlayerViewModel.mediaController = mediaController
            castPlayerViewModel.mediaController = mediaController
        }, MoreExecutors.directExecutor())

        // Fetch user's auth session, set in state, then compose app content
        lifecycleScope.launch {
            setContent {
                GrowthDayTheme {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = MaterialTheme.colorScheme.background
                    ) {
                        CompositionLocalProvider(
                            LocalAuthSession provides authSession,
                            LocalExoPlayerViewModel provides exoPlayerViewModel,
                            LocalCastPlayerViewModel provides castPlayerViewModel
                        ) {
                            AppNavigator()
                        }
                    }
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        BranchService.init(this)
    }

    override fun onResume() {
        super.onResume()
        orientationListener.enable()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        BranchService.handleNewIntent(this, intent)
    }

    override fun onPause() {
        super.onPause()
        orientationListener.disable()
    }
}

val LocalAuthSession =
    compositionLocalOf<AuthSessionModel> { error("No AuthSessionModel provided") }
val LocalExoPlayerViewModel =
    compositionLocalOf<ExoPlayerViewModel> { error("No ExoPlayerViewModel provided") }
val LocalCastPlayerViewModel =
    compositionLocalOf<CastPlayerViewModel> { error("No CastPlayerViewModel provided") }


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
