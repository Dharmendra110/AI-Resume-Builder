import { AI_TASK } from "../../constants/aiTasks.js";

import summaryPrompt from "../tasks/summaryPrompt.js";

import bulletPointsPrompt from "../tasks/bulletPointsPrompt.js";

import skillsPrompt from "../tasks/skillsPrompt.js";

import jobDescriptionPrompt from "../tasks/jobDescriptionPrompt.js";

import tailorResumePrompt from "../tasks/tailorResumePrompt.js";

import improveTextPrompt from "../tasks/improveTextPrompt.js";

const registry = new Map([
  [AI_TASK.GENERATE_SUMMARY, summaryPrompt],

  [AI_TASK.GENERATE_BULLETS, bulletPointsPrompt],

  [AI_TASK.SUGGEST_SKILLS, skillsPrompt],

  [AI_TASK.ANALYZE_JOB, jobDescriptionPrompt],

  [AI_TASK.TAILOR_RESUME, tailorResumePrompt],

  [AI_TASK.IMPROVE_TEXT, improveTextPrompt],
]);

export function getPromptBuilder(task) {
  const builder = registry.get(task);

  if (!builder) {
    throw new Error(`Unsupported AI task: ${task}`);
  }

  return builder;
}

export function getRegisteredTasks() {
  return [...registry.keys()];
}
