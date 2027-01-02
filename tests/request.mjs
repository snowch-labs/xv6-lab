// SPDX-License-Identifier: MIT
// A digest of what a kernel lesson asks the runtime to build and type, for its example and for its
// program to fix. The page's part of the kernel is not all of it: the programs, the commands and the
// limit decide Output too. break-answer.mjs writes it beside the example's run, and
// tests/quotes.test.mjs holds it against the lesson as it is now.
import {createHash} from 'node:crypto';

const FIELDS = ['file', 'from', 'ready', 'programs', 'commands', 'limit', 'boot'];
export const requestOf = (...parts) => createHash('sha256').update(JSON.stringify(parts.map(part => FIELDS.map(field => part[field] ?? null)))).digest('hex');
