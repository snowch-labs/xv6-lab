// SPDX-License-Identifier: MIT
// The runtime's frame is a page of its own, in the course's folder. A page that came from the
// site reads the saved copy only once it has checked its files against that copy (shell/course-copy.mjs),
// and the frame is no different: a lesson can open it early, while there is a connection, and
// its worker and the machine's files must still come from the copy once the connection goes.
// frame.html loads this beside frame.mjs, so the frame checks itself as every page does.
import {mountCourseCopy} from './shell/course-copy.mjs';

// NAMES.appId in machine.mjs, which loads the code runner, and the frame needs none of it.
const copy = mountCourseCopy({appId: 'xv6-trial', root: new URL('../', import.meta.url).href});
// The tests wait for this: the frame has done its check.
copy.updated.then(() => { window.courseCopyReady = true; });
