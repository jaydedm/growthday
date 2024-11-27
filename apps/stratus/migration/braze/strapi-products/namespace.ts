import { ProductNamespace } from './types';

/**
 * The list of product namespaces.
 *
 * Copy this from output of `output/strapi-product-namespaces.json`
 */
const productNamespaces = {
  '1': {
    id: 1,
    name: '01_Brendon10DayWellness_month_GD_Direct'
  },
  '2': {
    id: 2,
    name: '01_Coaching_month_GD_Direct'
  },
  '3': {
    id: 3,
    name: '01_GrowthGroup_month_GD_Direct'
  },
  '4': {
    id: 4,
    name: '01_Mastery_month_Bodi_Direct'
  },
  '5': {
    id: 5,
    name: '01_Mastery_month_GD_Direct'
  },
  '6': {
    id: 6,
    name: '01_Mastery_year_Bodi_Direct'
  },
  '7': {
    id: 7,
    name: '01_Mastery_year_GD_Direct'
  },
  '8': {
    id: 8,
    name: '01_Netflix_month_GD_Direct'
  },
  '9': {
    id: 9,
    name: '01_Pro_month_Bodi_Direct'
  },
  '10': {
    id: 10,
    name: '01_Pro_month_GD_Direct'
  },
  '11': {
    id: 11,
    name: '01_Pro_year_Bodi_Direct'
  },
  '12': {
    id: 12,
    name: '01_Pro_year_GD_Direct'
  },
  '13': {
    id: 13,
    name: '01_Starter_month_GD_Direct'
  },
  '14': {
    id: 14,
    name: '01_Starter_year_GD_Direct'
  },
  '15': {
    id: 15,
    name: '02_AdvCoachTraining__GD_Direct'
  },
  '16': {
    id: 16,
    name: '02_AdvHumanBehaviorChangeCourse__GD_Direct'
  },
  '17': {
    id: 17,
    name: '02_BurchardSecretsTop2__GD_Direct'
  },
  '18': {
    id: 18,
    name: '02_CoachingBusinessCourse__GD_Direct'
  },
  '19': {
    id: 19,
    name: '02_CoachingCourse__GD_Direct'
  },
  '20': {
    id: 20,
    name: '02_ConfidenceMasterclass__GD_Direct'
  },
  '21': {
    id: 21,
    name: '02_FocusDisciplineMasterclass__GD_Direct'
  },
  '22': {
    id: 22,
    name: '02_GreatestSpeakerTraining__GD_Direct'
  },
  '23': {
    id: 23,
    name: '02_GroupHabitBuildingCoaching__GD_Direct'
  },
  '24': {
    id: 24,
    name: '02_HPXGroupCoaching__GD_Direct'
  },
  '25': {
    id: 25,
    name: '02_HighPerformanceGPS__GD_Direct'
  },
  '26': {
    id: 26,
    name: '02_HighPerformanceSystem__GD_Direct'
  },
  '27': {
    id: 27,
    name: '02_June2024Recording__GD_Direct'
  },
  '28': {
    id: 28,
    name: '02_MindsetResilienceMasterclass__GD_Direct'
  },
  '29': {
    id: 29,
    name: '02_OvercomeStressOverwhelm__GD_Direct'
  },
  '30': {
    id: 30,
    name: '02_PersuasionMasterclass__GD_Direct'
  },
  '31': {
    id: 31,
    name: '02_ProductivityMasterclass__GD_Direct'
  },
  '32': {
    id: 32,
    name: '02_SelfDisciplineMasteryCourse__GD_Direct'
  },
  '33': {
    id: 33,
    name: '02_SuccessAccelerator__GD_Direct'
  },
  '34': {
    id: 34,
    name: '02_SuccessAccelerator_month_GD_Direct'
  },
  '35': {
    id: 35,
    name: '02_ThePerformanceEdge_OneTime_GD_Direct'
  },
  '36': {
    id: 36,
    name: '02_TotalProductBlueprint _month_GD_Direct'
  },
  '37': {
    id: 37,
    name: '02_TotalProductBlueprint__GD_Direct'
  },
  '38': {
    id: 38,
    name: '02_VideoCourses__GD_Direct'
  },
  '39': {
    id: 39,
    name: '02_WealthHabitsMasterclass__GD_Direct'
  },
  '40': {
    id: 40,
    name: '03_CHPC__GD_Direct'
  },
  '41': {
    id: 41,
    name: '03_CHPC_month_GD_Direct'
  },
  '42': {
    id: 42,
    name: '04_ExpertsAcademyAnnual_year_GD_Direct'
  },
  '43': {
    id: 43,
    name: '04_InfluencerBusinessProgram_month_GD_Direct'
  },
  '44': {
    id: 44,
    name: '04_InfluencerBusinessProgram_year_GD_Direct'
  },
  '45': {
    id: 45,
    name: '04_InfluencerPro__GD_Direct'
  },
  '46': {
    id: 46,
    name: '04_InfluencerPro_month_GD_Direct'
  },
  '47': {
    id: 47,
    name: '04_InfluencerPro_year_GD_Direct'
  },
  '48': {
    id: 48,
    name: '04_MarketingMonthly_month_GD_Direct'
  },
  '49': {
    id: 49,
    name: '04_SuccessAccelerator_year_GD_Direct'
  },
  '50': {
    id: 50,
    name: '05_Enterprise_year_GD_Direct'
  },
  '51': {
    id: 51,
    name: '05_Teams_year_GD_Direct'
  },
  '52': {
    id: 52,
    name: '06_HighPerformanceMastermind__GD_Direct'
  },
  '53': {
    id: 53,
    name: '06_HighPerformanceMastermind_month_GD_Direct'
  },
  '54': {
    id: 54,
    name: '06_HighPerformanceMastermind_year_GD_Direct'
  },
  '55': {
    id: 55,
    name: '06_NapaExperience__GD_Direct'
  },
  '56': {
    id: 56,
    name: '06_Ultra_OneTime_GD_Direct'
  },
  '57': {
    id: 57,
    name: '06_Ultra__GD_Direct'
  },
  '58': {
    id: 58,
    name: '06_Ultra_month_GD_Direct'
  },
  '59': {
    id: 59,
    name: '07_CoachingSummit__GD_Direct'
  },
  '60': {
    id: 60,
    name: '07_GrothDayLive__GD_Direct'
  },
  '61': {
    id: 61,
    name: '07_GrowthDayLA__GD_Direct'
  },
  '62': {
    id: 62,
    name: '07_GrowthDayLive__GD_Direct'
  },
  '63': {
    id: 63,
    name: '07_Ultra__GD_Direct'
  },
  '64': {
    id: 64,
    name: '08_HighPerformancePlanner__GD_Direct'
  },
  '65': {
    id: 65,
    name: '08_HighPerformancePlanner_year_GD_Direct'
  },
  '66': {
    id: 66,
    name: '08_Journal_OneTime_GD_Direct'
  },
  '67': {
    id: 67,
    name: '08_Planner_OneTime_GD_Direct'
  },
  '68': {
    id: 68,
    name: '11_Audiobooks_month_GD_Direct'
  },
  '69': {
    id: 69,
    name: '11_Audiobooks_year_GD_Direct'
  },
  '70': {
    id: 70,
    name: '11_Course_month_GD_Direct'
  },
  '71': {
    id: 71,
    name: '11_Courses_year_GD_Direct'
  },
  '72': {
    id: 72,
    name: '11_GrowthDayCourses_year_GD_Direct'
  },
  '73': {
    id: 73,
    name: '11_InfluencerPro__GD_Direct'
  },
  '74': {
    id: 74,
    name: '11_Mastery_month_GD_Direct'
  },
  '75': {
    id: 75,
    name: '12_Fee_OneTime_GD_Direct'
  },
  '76': {
    id: 76,
    name: '12_Fee__GD_Direct'
  }
};

export const mapProductNamespaces: Map<string, ProductNamespace> = new Map(
  Object.keys(productNamespaces).map((it) => [
    productNamespaces[it].name.toLowerCase(),
    productNamespaces[it]
  ])
);
