import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import * as CryptoJS from 'crypto-js';

export class EncryptionUtil {
  private static readonly KEY_SIZE = 16;
  private static readonly TRANSFORMATION = 'AES';
  private static instance: EncryptionUtil | null = null;
  private static ssmClient: SSMClient;

  private secretKey: CryptoJS.lib.WordArray | null = null;

  private constructor() {}

  // Initializes the EncryptionUtil instance and fetches the secret key from SSM
  public static async initialize(ssmParameterPath: string): Promise<void> {
    if (!EncryptionUtil.instance) {
      EncryptionUtil.instance = new EncryptionUtil();
      //EncryptionUtil.ssmClient = new SSMClient();
      await EncryptionUtil.instance.initializeSecretKey(ssmParameterPath);
    }
  }

  // Returns the singleton instance of EncryptionUtil, throws if not initialized
  public static getInstance(): EncryptionUtil {
    if (!EncryptionUtil.instance) {
      throw new Error(
        'EncryptionUtil not initialized. Call initialize() first.'
      );
    }
    return EncryptionUtil.instance;
  }

  // Fetches the encryption key from SSM and creates the secret key
  private async initializeSecretKey(ssmParameterPath: string): Promise<void> {
    try {
      //const encryptionKey = await this.getParameterFromSSM(ssmParameterPath);
      // UAT - const encryptionKey = 'Hk^sg6Nvdb$zMFmT';
      const encryptionKey = 'qqK$4L@s!ahkzcdd';
      this.secretKey = EncryptionUtil.createSecretKey(encryptionKey);
    } catch (error) {
      console.error('Error initializing secret key:', error);
      throw error;
    }
  }

  // Retrieves a parameter value from AWS Systems Manager Parameter Store
  private async getParameterFromSSM(parameterName: string): Promise<string> {
    const command = new GetParameterCommand({
      Name: parameterName,
      WithDecryption: true
    });

    try {
      const response = await EncryptionUtil.ssmClient.send(command);
      if (!response.Parameter || !response.Parameter.Value) {
        throw new Error('SSM Parameter not found or empty');
      }
      return response.Parameter.Value;
    } catch (error) {
      console.error('Error fetching parameter from SSM:', error);
      throw error;
    }
  }

  // Creates a secret key from the provided encryption key using SHA-1 hashing
  private static createSecretKey(
    encryptionKey: string
  ): CryptoJS.lib.WordArray {
    try {
      const key = CryptoJS.enc.Utf8.parse(encryptionKey);
      const sha1 = CryptoJS.SHA1(key);
      return CryptoJS.lib.WordArray.create(
        sha1.words.slice(0, this.KEY_SIZE / 4)
      );
    } catch (e) {
      console.error('Error creating secret key:', e);
      throw e;
    }
  }

  // Decrypts the provided data using AES encryption with the secret key
  public decrypt(data: string): string {
    if (!this.secretKey) {
      throw new Error('Secret key not initialized');
    }
    try {
      if (!data) {
        return data;
      }
      const decrypted = CryptoJS.AES.decrypt(data, this.secretKey, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      });
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error('Error while decrypting:', e);
      return '';
    }
  }

  // Encrypts the provided data using AES encryption with the secret key
  public encrypt(data: string): string {
    if (!this.secretKey) {
      throw new Error('Secret key not initialized');
    }
    try {
      if (!data) {
        return data;
      }
      const encrypted = CryptoJS.AES.encrypt(data, this.secretKey, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      });
      return encrypted.toString();
    } catch (e) {
      console.error('Error while encrypting:', e);
      return '';
    }
  }
}
