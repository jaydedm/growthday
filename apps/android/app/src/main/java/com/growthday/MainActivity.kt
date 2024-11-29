package com.growthday

import android.app.Activity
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
import androidx.navigation.NavHostController
import com.growthday.domain.usecase.InitializeMediaControllerUseCase
import com.growthday.models.AuthSessionModel
import com.growthday.models.mediaPlayer.CastPlayerViewModel
import com.growthday.models.mediaPlayer.ExoPlayerViewModel
import com.growthday.navigation.AppNavigator
import com.growthday.services.BranchService
import com.growthday.services.replicator.BranchReplicator
import com.growthday.styles.GrowthDayTheme
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : AppCompatActivity() {
    @Inject
    lateinit var initializeMediaController: InitializeMediaControllerUseCase

    @Inject
    lateinit var branchReplicator: BranchReplicator

    private val authSession: AuthSessionModel by viewModels()
    private val exoPlayerViewModel: ExoPlayerViewModel by viewModels()
    private val castPlayerViewModel: CastPlayerViewModel by viewModels()
    private lateinit var navController: NavHostController
    private val navControllerBundleKey = "navControllerBundleKey"

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge() // TODO: Determine how to change color of system bar icons to white
        super.onCreate(savedInstanceState)
        initializeMediaController.invoke()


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

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        BranchService.handleNewIntent(this, intent, branchReplicator)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putBundle(navControllerBundleKey, navController.saveState())
        super.onSaveInstanceState(outState)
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
