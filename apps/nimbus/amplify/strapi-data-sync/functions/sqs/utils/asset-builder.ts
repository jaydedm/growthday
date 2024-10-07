/**
 * A helper class that builds and array of assets from provided Strapi entry.
 *
 * Not all collections use all types of assets, e.g.:
 * - course lessons use standard media and legacy audio
 * - replays use standard media and legacy wistia
 */
export class AssetsBuilder {
  private readonly entry: any;
  private readonly slugId: any;
  private readonly assets: any[] = [];

  constructor(entry: any, slugId: string) {
    this.entry = entry;
    this.slugId = slugId;
  }

  fileExists(inputUrl: string): boolean {
    return this.assets.some((content) => content.url === inputUrl);
  }

  transform(): AssetsBuilder {
    // Should be called just once
    if (this.assets.length) {
      return this;
    }

    // Support for wistia id
    if (this.entry.media?.wistiaId) {
      this.assets.push({
        wistiaId: this.entry.media.wistiaId,
        parentId: this.slugId
      });
    }

    // Support for vimeo id
    if (this.entry.media?.vimeoId) {
      this.assets.push({
        vimeoId: this.entry.media.vimeoId,
        parentId: this.slugId
      });
    }

    // Support for uploaded audio files
    if (this.entry.media?.file) {
      this.assets.push({ ...this.entry.media.file, parentId: this.slugId });
    }

    // Support for external mp3 or video links
    if (this.entry.media?.url && !this.fileExists(this.entry.media.url)) {
      this.assets.push({
        url: this.entry.media.url,
        parentId: this.slugId
      });
    }
    return this;
  }

  transformOldWistiaAssets(): AssetsBuilder {
    // Support for old wistiaId
    if (
      this.entry.wistiaId &&
      !this.assets.some((content) => content.wistiaId === this.entry.wistiaId)
    ) {
      this.assets.push({
        wistiaId: this.entry.wistiaId,
        parentId: this.slugId
      });
    }
    return this;
  }

  transformOldAudioAssets(): AssetsBuilder {
    // Support for old audio contents array
    if (this.entry.audioContents?.length) {
      this.entry.audioContents.forEach((audioContent: any) => {
        if (!this.fileExists(audioContent.url)) {
          this.assets.push({ ...audioContent, parentId: this.slugId });
        }
      });
    }

    // Support for old mp3Content
    if (this.entry.mp3Content && !this.fileExists(this.entry.mp3Content.url)) {
      this.assets.push({ ...this.entry.mp3Content, parentId: this.slugId });
    }

    // Support for old mp3Link
    if (
      this.entry.mp3Link &&
      !this.fileExists(this.entry.mp3Link) &&
      this.entry.mp3Link.endsWith('.mp3')
    ) {
      this.assets.push({
        url: this.entry.mp3Link,
        parentId: this.slugId
      });
    }
    return this;
  }

  build(): any[] {
    return this.assets;
  }
}
