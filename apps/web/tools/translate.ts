import { i18nConfig } from '@/i18n/config';
import { Translate } from '@aws-sdk/client-translate';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import * as fs from 'fs';
import * as path from 'path';
import { flatten, unflatten } from 'flat';
import { config } from 'dotenv';
config({ path: ['.env', '.env.local'] });

const credentials = fromNodeProviderChain();

const translate = new Translate({
  region: process.env['AWS_REGION'],
  credentials,
});

const sourceLanguageCode = i18nConfig.defaultLocale;
const translationsDir = './public/locales';

function saveTranslationJson(
  lang: string,
  translations: Record<string, string>
) {
  const jsonFilePath = path.join(translationsDir, `${lang}.json`);
  const content = JSON.stringify(unflatten(translations), null, 2);
  fs.writeFileSync(jsonFilePath, content, 'utf8');
}

function loadTranslationJson(lang: string): Record<string, string> {
  const jsonFilePath = path.join(translationsDir, `${lang}.json`);
  if (fs.existsSync(jsonFilePath)) {
    const content = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));
    return flatten(content);
  }
  return {};
}

async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const params = {
    Text: text,
    SourceLanguageCode: sourceLang,
    TargetLanguageCode: targetLang,
  };
  try {
    const { TranslatedText } = await translate.translateText(params);
    console.log(`Translated ${text} to ${TranslatedText}`);
    return TranslatedText ?? '';
  } catch (error) {
    console.error('Error translating text:', error);
    throw error;
  }
}

async function translateLang(targetLang: string): Promise<void> {
  const sourceLangContent = loadTranslationJson(sourceLanguageCode);
  const targetLangContent = loadTranslationJson(targetLang);
  for (const key in sourceLangContent) {
    const sourceText = sourceLangContent[key];
    if (sourceText && !targetLangContent[key]) {
      targetLangContent[key] = await translateText(
        sourceText,
        sourceLanguageCode,
        targetLang
      );
    }
  }
  saveTranslationJson(targetLang, targetLangContent);
}

async function translateAll(): Promise<void> {
  const targetLanguages = i18nConfig.locales.filter(
    (lng) => lng !== sourceLanguageCode
  );
  for (const lang of targetLanguages) {
    await translateLang(lang);
    console.log(`Translated to ${lang}`);
  }
}

translateAll()
  .then(() => console.log('Translation completed.'))
  .catch((error) => console.error('Error in translation process:', error));
