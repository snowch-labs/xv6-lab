// SPDX-License-Identifier: MIT
// The part of Settings that saves the course for use without a connection, with this course's
// words (save-words.mjs). The course pins no runtime: the trial runtime's files stand in its own
// folder, runtime/v0.0.10/, so they are course files like the lessons. One copy holds them all
// (shell/course-copy.mjs), course-files.json lists them, and sw.js reads the copy. The runtime's
// frame is a page in that folder, so the copy serves it and every file that it loads.
import {mountCourseCopy} from './shell/course-copy.mjs';
import {mountCourseOffline} from './shell/course-offline.mjs';
import {text} from './save-words.mjs';
import {NAMES, release} from './machine.mjs';

export const copy = mountCourseCopy({appId: NAMES.appId, root: new URL('../', import.meta.url).href});
// The tests wait for this: the copy has done its work for this visit.
copy.updated.then(() => { window.courseCopyReady = true; });

// What an earlier Settings part, which saved the runtime apart, remembered here. Nothing reads it now.
try {
  for (const key of Object.keys(localStorage)) if (key.startsWith(`${NAMES.appId}:runtime:`)) localStorage.removeItem(key);
} catch { /* The browser blocks it. */ }

let panel;
// Puts the part into Settings, once. Remove stops the machine first, which reads the saved files.
export function showKept() {
  panel ??= mountCourseOffline({copy, appId: NAMES.appId, after: '#course-status', stop: release, text});
  return true;
}
