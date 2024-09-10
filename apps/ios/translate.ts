import { Translate } from '@aws-sdk/client-translate';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import * as fs from 'fs';
import * as path from 'path';

const credentials = fromNodeProviderChain();

const translate = new Translate({
  region: 'us-east-1',
  credentials,
});

const localizableFilePath = path.join(__dirname, 'Localizable.xcstrings');
const sourceLanguageCode = 'en'; // Source language code (English)
// const targetLanguages = ['en-GB', 'es', 'fr', 'pt-PT', 'fr-CA', 'pt-BR', 'de'];
const targetLanguages = ['en-GB', 'es', 'fr', 'pt-PT'];

// Function to read and parse Localizable.xcstrings
function readLocalizableFile(filePath: string): any {
  const fileContent = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContent);
}

// Function to write translations back to Localizable.xcstrings
function writeLocalizableFile(filePath: string, data: any) {
  const content = JSON.stringify(data, null, 2);
  fs.writeFileSync(filePath, content, 'utf8');
}

// Function to translate a string
async function translateText(text: string, targetLang: string): Promise<string> {
  const params = {
    Text: text,
    SourceLanguageCode: sourceLanguageCode,
    TargetLanguageCode: targetLang,
  };
  try {
    if (!text) return  text

    const { TranslatedText } = await translate.translateText(params);
    return TranslatedText ?? text;
  } catch (error) {
    console.error(`Error translating "${text}" to ${targetLang}:`, error);
    return text;
  }
}

// Function to process and translate missing values in the localization object
async function translateMissingValues(localizations: any, key: string) {
  // Handle case where the entry doesn't have any localizations
  if (!localizations) {
    localizations = {};
  }

  const sourceValue = localizations[sourceLanguageCode]?.stringUnit?.value || key; // Fallback to key if no source value
  for (const targetLang of targetLanguages) {
    if (!localizations[targetLang]) {
      // Initialize missing localization entry for the target language
      const translatedText = await translateText(sourceValue, targetLang);
      localizations[targetLang] = {
        stringUnit: {
          state: 'translated',
          value: translatedText,
        },
      };
      console.log(`Translated "${sourceValue}" to "${translatedText}" for language ${targetLang}`);
    }
  }

  return localizations;
}

// Main function to process translations
async function translateLocalizableFile() {
  const data = readLocalizableFile(localizableFilePath);

  for (const key in data.strings) {
    if (!data.strings[key].localizations) {
      data.strings[key].localizations = {}; // Initialize empty localizations object if missing
    }

    const localizations = data.strings[key].localizations;
    data.strings[key].localizations = await translateMissingValues(localizations, key);
  }

  writeLocalizableFile(localizableFilePath, data);
}

translateLocalizableFile()
  .then(() => console.log('Translation process completed successfully.'))
  .catch((error) => console.error('Error during translation process:', error));
