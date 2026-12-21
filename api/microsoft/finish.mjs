// POST /api/microsoft/finish { device }: 202 while Microsoft is waiting for the person. Once they have signed in
// there, this signs in to Portal as the launcher does and answers 200 with a one-minute `ticket`, which the sign-in page
// trades for its own sign-in at Portal's /auth/web/finish, exactly like the link from the launcher.
import { Stop, answer, failed, microsoftSignIn, minecraftSignIn, read, websiteTicket } from "../_minecraft.mjs";

export async function POST(request) {
  try {
    const { device } = await read(request);
    if (typeof device !== "string" || device.length < 10 || device.length > 2048 || !/^[\w.~+/=-]+$/.test(device))
      throw new Stop(400, "bad_request", "That request couldn't be read.");
    const microsoft = await microsoftSignIn(device);
    if (!microsoft) return answer(202, { waiting: true });
    const ticket = await websiteTicket(await minecraftSignIn(microsoft));
    return answer(200, { ticket });
  } catch (e) {
    return failed(e);
  }
}
