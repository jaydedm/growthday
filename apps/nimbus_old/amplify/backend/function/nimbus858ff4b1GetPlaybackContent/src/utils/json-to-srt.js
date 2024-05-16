/**
 * Converts caption data from JSON format to SubRip Text (SRT) format.
 *
 * This function iterates over an array of caption objects, converting each one into the SRT format.
 * Each caption object is expected to have `start` and `end` properties indicating the time range,
 * and a `text` property containing the caption text as an array of strings. The function formats
 * the time range according to the SRT standard and joins the text lines with newline characters.
 * Each caption block in the resulting SRT data includes a sequential number, the formatted time range,
 * and the caption text, separated by newline characters.
 *
 * @param {Array<{start: number, end: number, text: string[]}>} jsonCaptions - An array of caption objects with `start`, `end`, and `text` properties.
 * @returns {string} A string containing the formatted SRT data.
 */
function jsonToSrt(jsonCaptions) {
  let srtData = "";

  for (let i = 0; i < jsonCaptions.length; i++) {
    const caption = jsonCaptions[i];
    const startTime = formatTime(caption.start);
    const endTime = formatTime(caption.end);
    const text = caption.text.join("\n");

    srtData += `${i + 1}\n${startTime} --> ${endTime}\n${text}\n\n`;
  }

  return srtData;
}

/**
 * Formats a time value in seconds to a string in the SRT time format (HH:MM:SS,mmm).
 *
 * This helper function converts a numerical time value into a formatted string suitable for SRT files.
 * It calculates hours, minutes, seconds, and milliseconds from the total time in seconds, and pads each
 * unit with leading zeros to ensure proper formatting. The formatted time components are then concatenated
 * with colons and a comma to separate milliseconds, following the SRT time code format.
 *
 * @param {number} timeInSeconds - The time value in seconds to be formatted.
 * @returns {string} A string representing the formatted time in HH:MM:SS,mmm format.
 */
function formatTime(timeInSeconds) {
  const pad = (num, size) => ("000" + num).slice(size * -1);
  let time = timeInSeconds * 1000;
  const hours = Math.floor(time / 3600000);
  time -= hours * 3600000;
  const minutes = Math.floor(time / 60000);
  time -= minutes * 60000;
  const seconds = Math.floor(time / 1000);
  const milliseconds = time - seconds * 1000;

  return (
    pad(hours, 2) +
    ":" +
    pad(minutes, 2) +
    ":" +
    pad(seconds, 2) +
    "," +
    pad(milliseconds, 3)
  );
}

module.exports = { jsonToSrt };
