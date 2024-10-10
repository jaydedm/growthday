package com.growthday.views.daily

import android.annotation.SuppressLint
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.media.AudioTrack.MODE_STREAM
import androidx.compose.runtime.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Composable
fun DailyAudioPreview(
    isMicEnabled: Boolean
) {
    var audioRecord: AudioRecord? by remember { mutableStateOf(null) }
    var audioTrack: AudioTrack? by remember { mutableStateOf(null) }
    var isRecording by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(isMicEnabled) {
        if (isMicEnabled && !isRecording) {
            coroutineScope.launch(Dispatchers.IO) {
                val (record, track) = startAudioCaptureAndPlayback()
                audioRecord = record
                audioTrack = track
                isRecording = true
            }
        } else if (!isMicEnabled && isRecording) {
            stopAudioCapture(audioRecord, audioTrack)
            isRecording = false
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            stopAudioCapture(audioRecord, audioTrack)
        }
    }
}

@SuppressLint("MissingPermission")
private fun startAudioCaptureAndPlayback(): Pair<AudioRecord, AudioTrack> {
    val sampleRate = 44100
    val bufferSize = AudioRecord.getMinBufferSize(
        sampleRate,
        AudioFormat.CHANNEL_IN_MONO,
        AudioFormat.ENCODING_PCM_16BIT
    )

    val audioRecord = AudioRecord(
        MediaRecorder.AudioSource.MIC,
        sampleRate,
        AudioFormat.CHANNEL_IN_MONO,
        AudioFormat.ENCODING_PCM_16BIT,
        bufferSize
    )

    val audioTrack = AudioTrack.Builder()
        .setAudioAttributes(
            AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build()
        )
        .setAudioFormat(
            AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(sampleRate)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .build()
        )
        .setBufferSizeInBytes(bufferSize)
        .setTransferMode(MODE_STREAM)
        .build()

    audioTrack.setVolume(AudioTrack.getMaxVolume())
    audioRecord.startRecording()
    audioTrack.play()

    val thread = Thread {
        val audioBuffer = ShortArray(bufferSize)
        while (audioRecord.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
            val numberOfShort = audioRecord.read(audioBuffer, 0, bufferSize)
            audioTrack.write(audioBuffer, 0, numberOfShort, AudioTrack.WRITE_BLOCKING)
        }
    }
    thread.start()

    return Pair(audioRecord, audioTrack)
}

private fun stopAudioCapture(audioRecord: AudioRecord?, audioTrack: AudioTrack?) {
    audioRecord?.apply {
        stop()
        release()
    }
    audioTrack?.apply {
        stop()
        release()
    }
}
