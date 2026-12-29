// SPDX-License-Identifier: MIT
// This course's words for the part of Settings that saves the course (kept.mjs). They stand in
// place of the shared part's words (shell/course-offline.mjs), which speak of a machine. This
// course calls it the files that run your programs: xv6, the emulator and the C compiler.
import {megabytes} from './shell/course-offline.mjs';

const AGAIN = 'The files already here stay.';
export const text = {
  saved: {
    none: 'This course is not saved on this device.',
    partial: `The saved copy of this course is not complete. Save again to finish it. ${AGAIN}`,
    complete: 'Every lesson is saved on this device, with the files that run your programs. You can use this course without a connection.',
  },
  reading: 'Looking for the saved course on this device\u2026',
  unread: 'The saved course on this device could not be read.',
  size: bytes => `About ${megabytes(bytes)} to download.`,
  saving: (done, total) => `Saving the lessons and the files that run your programs: ${megabytes(done)} of ${megabytes(total)}. You can close this and keep working.`,
  savedAll: 'Every lesson is saved on this device, with the files that run your programs. Every file was checked.',
  failed: `Some files could not be saved, so this course does not work without a connection yet. ${AGAIN} Save again to finish.`,
  quota: `This device does not have enough free space to save the course. ${AGAIN} Free some space, then save again.`,
  clearing: 'Clearing this site\u2019s data in the browser removes the saved course and your work in it. Export your work to keep a copy.',
  removeQuestion: 'Remove the saved lessons and the files that run your programs from this device? A program that runs stops first. Your programs and your progress are kept.',
  removed: 'The saved course was removed. Your programs and your progress are kept.',
  removedSince: 'The course was saved, then removed from this device, perhaps in another tab. Save it again to use it without a connection.',
};
