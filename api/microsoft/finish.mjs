// POST /api/microsoft/finish { device, challenge }: 202 while Microsoft is waiting for the person. Once they have signed
// in there, this signs the challenge the page got from Portal and answers 200 with the `proof`, which the page takes to
// Portal's /auth/web/proof for its own sign-in.
import { CHALLENGE, Stop, answer, failed, microsoftSignIn, minecraftSignIn, read, websiteProof } from "../_minecraft.mjs";

export async function POST(request) {
  try {
    const { device, challenge } = await read(request);
    if (typeof device !== "string" || device.length < 10 || device.length > 2048 || !/^[\w.~+/=-]+$/.test(device))
      throw new Stop(400, "bad_request", "That request couldn't be read.");
    // looked at before Microsoft is asked: it hands out a sign-in only once
    if (typeof challenge !== "string" || !CHALLENGE.test(challenge))
      throw new Stop(400, "old_page", "This page is out of date. Reload it and try again.");
    const microsoft = await microsoftSignIn(device);
    if (!microsoft) return answer(202, { waiting: true });
    return answer(200, { proof: await websiteProof(await minecraftSignIn(microsoft), challenge) });
  } catch (e) {
    return failed(e);
  }
}
