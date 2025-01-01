import type { Schema } from '../../../data/resource';
import { MongoDocument } from '../../utils/mongo-util';

export type CreateCertificateInput = Schema['CourseCertificate']['createType'];
//AchievementCertificate
export interface AchievementCertificate extends MongoDocument {
  id: string | null; // Nullable
  createTimestamp: number; // Unix timestamp in milliseconds
  updateTimestamp: number; // Unix timestamp in milliseconds
  deleteTimestamp: number | null; // Nullable Unix timestamp in milliseconds
  uuid: string; // UUID
  userName: string;
  authorName: string; // Can be empty
  date: string; // Date as a string (e.g., "Jan 17, 2024")
  courseName: string;
  sourceId: string; // Stringified ID
  url: string; // URL string
  achievementId: string; // MongoDB ObjectId as a string
  courseTitleUid: string; // Course title UID
}

export function transformCertificate(
  certificate: AchievementCertificate,
  owner: string
): CreateCertificateInput {
  let entityId = certificate.courseTitleUid;
  if (!entityId) {
    entityId = 'course-no-longer-available';
  }
  return {
    entityId,
    image: {
      url: certificate.url + '/high-res.png'
    },
    owner: owner,
    userProfileId: owner,
    createdAt: new Date(certificate.createTimestamp).toISOString()
  };
}
