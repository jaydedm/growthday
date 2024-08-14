import { i18nConfig } from '@/i18n/config';
import { Translate } from '@aws-sdk/client-translate';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import * as fs from 'fs';
import * as path from 'path';
import { flatten, transform as unflatten } from 'dottie';
import { AWS_REGION } from './aws-env';

const credentials = fromNodeProviderChain();

const translate = new Translate({
  region: AWS_REGION,
  credentials
});

const sourceLanguageCode = i18nConfig.defaultLocale;
const translationsDir = './public/locales';

interface Item {
  key: string;
  value: string;
}

interface StructuredText {
  variable: string;
  type: string;
  items: Item[];
}

function isStructuredText(input: string) {
  return (
    input[0] === '{' &&
    input[input.length - 2] === '}' &&
    input[input.length - 1] === '}'
  );
}

function parseStructuredText(input: string): StructuredText | null {
  if (!isStructuredText(input)) {
    return null;
  }

  // Remove the outermost braces
  const trimmedInput = input.substring(1, input.length - 1);

  // Split the main parts
  const parts = trimmedInput.split(/,(?![^{}]*\})/); // Splits at commas not within curly braces
  if (parts.length < 3) {
    return null; // Not enough parts
  }

  const variable = parts[0].trim();
  const type = parts[1].trim();
  const itemsPart = parts.slice(2).join(',');
  const items: Item[] = [];

  // Extract nested items
  const itemPattern = /(\w+)\s*\{([^}]*)\}/g;
  let match: RegExpExecArray | null;

  while ((match = itemPattern.exec(itemsPart)) !== null) {
    items.push({
      key: match[1].trim(),
      value: match[2].trim()
    });
  }

  return {
    variable,
    type,
    items
  };
}
function constructStructuredText(input: StructuredText) {
  return `{${input.variable}, ${input.type},${input.items.reduce(
    (previousValue, { value, key }) => `${previousValue} ${key} {${value}}`,
    ``
  )}}`;
}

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
    TargetLanguageCode: targetLang
  };
  try {
    const { TranslatedText } = await translate.translateText(params);
    console.log(`Translated ${text} to ${TranslatedText}`);
    return (TranslatedText ?? '').replace(' ', '');
  } catch (error) {
    console.error('Error translating text:', error);
    throw error;
  }
}

async function translateStructuredText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const structuredText = parseStructuredText(text);
  if (structuredText) {
    const translatedItems = await Promise.all(
      structuredText.items.map(async ({ key, value }) => {
        const translatedText = await translateText(
          value,
          sourceLang,
          targetLang
        );
        return { key, value: translatedText };
      })
    );
    return constructStructuredText({
      ...structuredText,
      items: translatedItems
    });
  }
  return '';
}

async function translateLang(targetLang: string): Promise<void> {
  const sourceLangContent = loadTranslationJson(sourceLanguageCode);
  const targetLangContent = loadTranslationJson(targetLang);
  for (const key in sourceLangContent) {
    const sourceText = sourceLangContent[key];
    if (sourceText && !targetLangContent[key]) {
      targetLangContent[key] = await (isStructuredText(sourceText)
        ? translateStructuredText(sourceText, sourceLanguageCode, targetLang)
        : translateText(sourceText, sourceLanguageCode, targetLang));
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
