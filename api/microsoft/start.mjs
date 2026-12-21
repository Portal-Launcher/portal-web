// POST /api/microsoft/start: a code from Microsoft for the person to type at microsoft.com/link.
// The answer's `device` is Microsoft's own handle on that code. It means nothing without the person signing in at
// Microsoft, and it is only ever sent back here, to /api/microsoft/finish.
import { answer, failed, read, startCode } from "../_minecraft.mjs";

export async function POST(request) {
  try {
    await read(request);
    return answer(200, await startCode());
  } catch (e) {
    return failed(e);
  }
}
