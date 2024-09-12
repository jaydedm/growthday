import { Translate } from '@aws-sdk/client-translate';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import * as fs from 'fs';
import * as path from 'path';
import * as xml2js from 'xml2js';

const credentials = fromNodeProviderChain();
const translate = new Translate({
  region: 'us-east-1',
  credentials,
});

// Define directories and target languages
const sourceStringsFile = './app/src/main/res/values/strings.xml';
const translationDirectories = {
  'pt-PT': './app/src/main/res/values-pt-rPT/strings.xml',
  'pt-BR': './app/src/main/res/values-pt-rBR/strings.xml',
  'fr-FR': './app/src/main/res/values-fr-rFR/strings.xml',
  'fr-CA': './app/src/main/res/values-fr-rCA/strings.xml',
  'es-ES': './app/src/main/res/values-es-rES/strings.xml',
  'en-US': './app/src/main/res/values-en-rUS/strings.xml',
  'en-GB': './app/src/main/res/values-en-rGB/strings.xml',
};

// Function to parse an XML file into a JavaScript object
async function parseXml(filePath: string): Promise<any> {
  const fileContent = fs.readFileSync(filePath, 'utf8');
  return xml2js.parseStringPromise(fileContent);
}

// Function to write a JavaScript object back to an XML file
function writeXml(filePath: string, obj: any) {
  const builder = new xml2js.Builder();
  const xmlContent = builder.buildObject(obj);
  fs.writeFileSync(filePath, xmlContent, 'utf8');
}

// Function to escape special characters for Android strings.xml
// Skips already escaped characters and avoids double escaping
function escapeSpecialChars(text: string): string {
  return text
    // Ensure that single quotes are escaped only if they are not already escaped
    .replace(/(?<!\\)'/g, "\\'")
    // Ensure that backslashes are escaped only if they are not part of an escape sequence
    .replace(/(?<!\\)(\\)(?!['\\])/g, "\\\\")
    // Ensure ampersands are not double-escaped
    .replace(/&(?!(amp|lt|gt);)/g, "&amp;")
    // Escape less than and greater than characters
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    // Ensure percent signs are properly escaped
    .replace(/(?<!%)%(?!%)/g, "%%");
}

// Function to translate text using AWS Translate API and escape special characters
async function translateText(text: string, targetLang: string): Promise<string> {
  const params = {
    Text: text,
    SourceLanguageCode: 'en',
    TargetLanguageCode: targetLang,
  };
  try {
    const { TranslatedText } = await translate.translateText(params);
    const escapedText = escapeSpecialChars(TranslatedText ?? text); // Apply escaping
    console.log(`Translated "${text}" to "${escapedText}" for language ${targetLang}`);
    return escapedText;
  } catch (error) {
    console.error(`Error translating "${text}" to ${targetLang}:`, error);
    return escapeSpecialChars(text); // Return original text with escaping in case of error
  }
}

// Function to sort strings by the 'name' attribute
function sortStringsByName(strings: any[]): any[] {
  return strings.sort((a, b) => {
    const nameA = a.$.name.toUpperCase();
    const nameB = b.$.name.toUpperCase();
    return nameA.localeCompare(nameB);
  });
}

// Function to check if a string is translatable
function isTranslatable(stringEntry: any): boolean {
  return !stringEntry.$?.translatable || stringEntry.$.translatable !== 'false';
}

// Function to read and merge translations for a specific language
async function processLanguageTranslations(langCode: string, targetFilePath: string, sourceStrings: any) {
  let targetStrings: any = { resources: { string: [] } };

  // Check if target language file exists, and parse it if it does
  if (fs.existsSync(targetFilePath)) {
    targetStrings = await parseXml(targetFilePath);
  }

  const targetStringMap = targetStrings.resources?.string?.reduce((map: any, item: any) => {
    map[item.$.name] = item._;
    return map;
  }, {}) || {};

  const newStrings = [];

  // Iterate over the English strings, and translate if not already present and if translatable
  for (const stringEntry of sourceStrings.resources.string) {
    const stringKey = stringEntry.$.name;
    const stringValue = stringEntry._;

    // Skip if string is marked as translatable="false"
    if (!isTranslatable(stringEntry)) {
      console.log(`Skipping translation for "${stringKey}" as it's marked translatable="false"`);
      continue;
    }

    // If the key is missing in the target language file, translate and add it
    if (!targetStringMap[stringKey]) {
      const translatedText = await translateText(stringValue, langCode);
      newStrings.push({ $: { name: stringKey }, _: translatedText });
    }
  }

  // Merge new strings into the target file and sort them by 'name'
  if (newStrings.length > 0) {
    targetStrings.resources.string = [...(targetStrings.resources.string || []), ...newStrings];
    targetStrings.resources.string = sortStringsByName(targetStrings.resources.string); // Sort strings by 'name'
    writeXml(targetFilePath, targetStrings);
    console.log(`Updated ${targetFilePath} with ${newStrings.length} new translations.`);
  } else {
    console.log(`No missing translations for ${targetFilePath}`);
  }
}


// Main function to process all translations
async function processAllTranslations() {
  const sourceStrings = await parseXml(sourceStringsFile);

  // Process translations for each language
  for (const [langCode, targetFilePath] of Object.entries(translationDirectories)) {
    await processLanguageTranslations(langCode, targetFilePath, sourceStrings);
  }
}

processAllTranslations()
  .then(() => console.log('Translation process completed successfully.'))
  .catch((error) => console.error('Error during translation process:', error));
