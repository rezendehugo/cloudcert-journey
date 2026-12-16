import { AIB_QUESTIONS } from "../server/aib-questions.ts";
import { AIF_V11_QUESTIONS } from "../server/aif-v11-questions.ts";
import { AIB_COMMUNITY_QUESTIONS } from "../server/aib-community-questions.ts";
import { SAA_COMMUNITY_QUESTIONS } from "../server/saa-community-questions.ts";
import { cloudCertPrepQuestions } from "../server/cloudcertprep.ts";
import type { Question } from "./types.ts";

export const staticQuestions: Question[] = [
  ...AIB_QUESTIONS, ...AIF_V11_QUESTIONS, ...AIB_COMMUNITY_QUESTIONS, ...SAA_COMMUNITY_QUESTIONS,
  ...cloudCertPrepQuestions("aif-c01"), ...cloudCertPrepQuestions("clf-c02"),
];
