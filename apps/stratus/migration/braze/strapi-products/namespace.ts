import { ProductNamespace } from './types';

/**
 * The list of product namespaces.
 *
 * Copy this from output of `output/strapi-product-namespaces.json`
 */
const productNamespaces = {
  "1": {
    "id": 1,
    "name": "01_Brendon10DayWellness"
  },
  "2": {
    "id": 2,
    "name": "01_Coaching"
  },
  "3": {
    "id": 3,
    "name": "01_Mastery"
  },
  "4": {
    "id": 4,
    "name": "01_Netflix"
  },
  "5": {
    "id": 5,
    "name": "01_Pro"
  },
  "6": {
    "id": 6,
    "name": "01_Starter"
  },
  "7": {
    "id": 7,
    "name": "02_AdvCoachTraining"
  },
  "8": {
    "id": 8,
    "name": "02_AdvHumanBehaviorChangeCourse"
  },
  "9": {
    "id": 9,
    "name": "02_BurchardSecretsTop2"
  },
  "10": {
    "id": 10,
    "name": "02_CoachingBusinessCourse"
  },
  "11": {
    "id": 11,
    "name": "02_CoachingCourse"
  },
  "12": {
    "id": 12,
    "name": "02_ConfidenceMasterclass"
  },
  "13": {
    "id": 13,
    "name": "02_FocusDisciplineMasterclass"
  },
  "14": {
    "id": 14,
    "name": "02_GreatestSpeakerTraining"
  },
  "15": {
    "id": 15,
    "name": "02_GroupHabitBuildingCoaching"
  },
  "16": {
    "id": 16,
    "name": "02_HPXGroupCoaching"
  },
  "17": {
    "id": 17,
    "name": "02_HighPerformanceGPS"
  },
  "18": {
    "id": 18,
    "name": "02_HighPerformanceSystem"
  },
  "19": {
    "id": 19,
    "name": "02_June2024Recording"
  },
  "20": {
    "id": 20,
    "name": "02_MindsetResilienceMasterclass"
  },
  "21": {
    "id": 21,
    "name": "02_OvercomeStressOverwhelm"
  },
  "22": {
    "id": 22,
    "name": "02_PersuasionMasterclass"
  },
  "23": {
    "id": 23,
    "name": "02_ProductivityMasterclass"
  },
  "24": {
    "id": 24,
    "name": "02_SelfDisciplineMasteryCourse"
  },
  "25": {
    "id": 25,
    "name": "02_SuccessAccelerator"
  },
  "26": {
    "id": 26,
    "name": "02_ThePerformanceEdge"
  },
  "27": {
    "id": 27,
    "name": "02_TotalProductBlueprint"
  },
  "28": {
    "id": 28,
    "name": "02_VideoCourses"
  },
  "29": {
    "id": 29,
    "name": "02_WealthHabitsMasterclass"
  },
  "30": {
    "id": 30,
    "name": "03_CHPC"
  },
  "31": {
    "id": 31,
    "name": "04_ExpertsAcademyAnnual"
  },
  "32": {
    "id": 32,
    "name": "04_InfluencerBusinessProgram"
  },
  "33": {
    "id": 33,
    "name": "04_InfluencerPro"
  },
  "34": {
    "id": 34,
    "name": "04_MarketingMonthly"
  },
  "35": {
    "id": 35,
    "name": "04_SuccessAccelerator"
  },
  "36": {
    "id": 36,
    "name": "05_Enterprise"
  },
  "37": {
    "id": 37,
    "name": "05_Teams"
  },
  "38": {
    "id": 38,
    "name": "06_HighPerformanceMastermind"
  },
  "39": {
    "id": 39,
    "name": "06_NapaExperience"
  },
  "40": {
    "id": 40,
    "name": "06_Ultra"
  },
  "41": {
    "id": 41,
    "name": "07_CoachingSummit"
  },
  "42": {
    "id": 42,
    "name": "07_GrothDayLive"
  },
  "43": {
    "id": 43,
    "name": "07_GrowthDayLA"
  },
  "44": {
    "id": 44,
    "name": "07_GrowthDayLive"
  },
  "45": {
    "id": 45,
    "name": "07_Ultra"
  },
  "46": {
    "id": 46,
    "name": "08_HighPerformancePlanner"
  },
  "47": {
    "id": 47,
    "name": "08_Journal"
  },
  "48": {
    "id": 48,
    "name": "08_Planner"
  },
  "49": {
    "id": 49,
    "name": "11_Audiobooks"
  },
  "50": {
    "id": 50,
    "name": "11_Courses"
  },
  "51": {
    "id": 51,
    "name": "11_GrowthDayCourses"
  },
  "52": {
    "id": 52,
    "name": "11_GrowthGroupPackage"
  },
  "53": {
    "id": 53,
    "name": "11_InfluencerPro"
  },
  "54": {
    "id": 54,
    "name": "11_Mastery"
  },
  "55": {
    "id": 55,
    "name": "12_Fee"
  }
};

export const mapProductNamespaces: Map<string, ProductNamespace> = new Map(
  Object.keys(productNamespaces).map((it) => [
    productNamespaces[it].name.toLowerCase(),
    productNamespaces[it]
  ])
);
