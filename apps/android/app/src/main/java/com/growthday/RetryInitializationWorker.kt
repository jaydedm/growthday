package com.growthday

import android.app.Application
import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters

class RetryInitializationWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        return try {
            InitializationManager.initialize(MainApplication.getInstance())
            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
    }
}

fun scheduleRetryInitialization(application: Application) {
    val workRequest = OneTimeWorkRequestBuilder<RetryInitializationWorker>()
        .setConstraints(
            Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build())
        .build()

    WorkManager.getInstance(application).enqueueUniqueWork(
        "RetryInitialization",
        ExistingWorkPolicy.KEEP,
        workRequest
    )
}
