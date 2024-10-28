package com.growthday.services

import android.app.Application
import android.content.Intent
import android.util.Log
import androidx.appcompat.app.AppCompatActivity
import io.branch.referral.Branch

object BranchService {
    private const val TAG = "BranchService"

    fun load(application: Application) {
        Branch.enableLogging()
        Branch.getAutoInstance(application)
    }

    fun init(activity: AppCompatActivity) {
        Branch.sessionBuilder(activity)
            .withCallback { branchUniversalObject, linkProperties, error ->
                if (error != null) {
                    Log.e(TAG, "Branch SDK init failed. Caused by -" + error.message)
                } else {
                    Log.i(TAG, "Branch SDK init complete!")
                    if (branchUniversalObject != null) {
                        Log.i(TAG, "title " + branchUniversalObject.title)
                        Log.i(
                            TAG, "CanonicalIdentifier " + branchUniversalObject.canonicalIdentifier
                        )
                        Log.i(
                            TAG, "metadata " + branchUniversalObject.contentMetadata.convertToJson()
                        )
                    }
                    if (linkProperties != null) {
                        Log.i(TAG, "Channel " + linkProperties.channel)
                        Log.i(TAG, "control params " + linkProperties.controlParams)
                    }
                }
            }.withData(activity.intent.data).init()
    }

    fun handleNewIntent(activity: AppCompatActivity, intent: Intent) {
        activity.intent = intent;
        if (intent.hasExtra("branch_force_new_session") && intent.getBooleanExtra(
                "branch_force_new_session", false
            )
        ) {
            Branch.sessionBuilder(activity).withCallback { referringParams, error ->
                if (error != null) {
                    Log.e(TAG, error.message)
                } else if (referringParams != null) {
                    Log.i(TAG, referringParams.toString())
                }
            }.reInit()
        }
    }
}
