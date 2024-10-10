import { IAuthors } from './authors';
import { ICourses } from './courses';
import { IFile } from './file';
import { IKeywordGroup } from './keyword-group';
import { IMedia } from './media';
import { ISignup } from './signup';

/**
 * Model definition for event
 */
export interface IEvents {
  id: number;
  name: string;
  description: string;
  background: IFile;
  vimeoUrl?: string;
  guestName?: string;
  topic?: string;
  author?: string;
  instructor?: string;
  isPublished: boolean;
  eventStartDate: string;
  eventEndDate: string;
  wistiaId?: string;
  mp3Link?: string;
  mp3Content?: IFile;
  worksheetLink?: string;
  worksheetContents?: IFile;
  nameUid: string;
  verticalThumbnail: IFile;
  dashboardThumbnail?: IFile;
  authorProfile?: IAuthors;
  thumbnail?: IFile;
  isFree?: boolean;
  signup?: ISignup;
  retired?: boolean;
  unlisted?: boolean;
  retiredCourse?: ICourses;
  media?: IMedia;
  keywordGroups?: IKeywordGroup[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
