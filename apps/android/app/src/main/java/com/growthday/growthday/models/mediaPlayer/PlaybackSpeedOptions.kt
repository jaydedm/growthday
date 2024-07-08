package com.growthday.growthday.models.mediaPlayer

enum class PlaybackSpeedOptions(val value: Float) {
    x_25(.25f),
    x_50(.5f),
    x_75(.75f),
    x1(1.0f),
    x1_25(1.25f),
    x1_75(1.75f),
    x2(2.0f);

    override fun toString(): String = when (this) {
        x_25 -> "0.25x"
        x_50 -> "0.5x"
        x_75 -> "0.75x"
        x1 -> "Normal"
        x1_25 -> "1.25x"
        x1_75 -> "1.75x"
        x2 -> "2x"
    }
}
