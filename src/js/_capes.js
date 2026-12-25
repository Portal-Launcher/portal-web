// What each cape was for. The service says it in English (src/capes.json in portal-api); here it is in the page's language.
// A cape this page does not know yet keeps the service's words.
import { t } from "./_say.js";

const SAYS = {
  "The first cape for people who work at Mojang.": t("acc.cape.is.mojangClassic"),
  "For people who worked at Mojang, before the Mojang Studios cape.": t("acc.cape.is.mojang"),
  "For people who work at Mojang Studios.": t("acc.cape.is.mojangStudios"),
  "For people who helped translate Minecraft.": t("acc.cape.is.translator"),
  "For people who helped translate Minecraft into Chinese.": t("acc.cape.is.chineseTranslator"),
  "For translating Minecraft into Japanese. Only one player has it.": t("acc.cape.is.translatorJapanese"),
  "For moderators of the Minecraft bug tracker.": t("acc.cape.is.mojiraModerator"),
  "For winners of a Cobalt League tournament in 2016.": t("acc.cape.is.cobalt"),
  "For the best players of Scrolls, another game by Mojang.": t("acc.cape.is.scrolls"),
  "For people whose maps are on Minecraft Realms.": t("acc.cape.is.realmsMapmaker"),
  "For the player who bought the one millionth copy of Minecraft.": t("acc.cape.is.millionthCustomer"),
  "Given to one player.": t("acc.cape.is.onePlayer"),
  "Named after Oxeye Game Studio. Very few people have it.": t("acc.cape.is.oxeye"),
  "A test cape. Very few people have it.": t("acc.cape.is.blueprint"),
  "For moving a Mojang account to a Microsoft account.": t("acc.cape.is.migrator"),
  "For owning both Java and Bedrock Edition before June 2022.": t("acc.cape.is.vanilla"),
  "For voting in the 2023 Mob Vote.": t("acc.cape.is.cherryBlossom"),
  "Free in 2024, for Minecraft's 15th anniversary.": t("acc.cape.is.15thAnniversary"),
  "For watching Minecraft on Twitch in 2024.": t("acc.cape.is.purpleHeart"),
  "For watching Minecraft on TikTok in 2024.": t("acc.cape.is.followers"),
  "For finishing the challenges at the MCC 15th anniversary party in 2024.": t("acc.cape.is.mcc15thYear"),
  "For visiting Minecraft Experience: Villager Rescue.": t("acc.cape.is.minecraftExperience"),
  "For a challenge in the Eerie Mojang Office Party event.": t("acc.cape.is.mojangOffice"),
  "For watching Minecraft on Twitch in 2025, for A Minecraft Movie.": t("acc.cape.is.home"),
  "For watching Minecraft on TikTok in 2025, for A Minecraft Movie.": t("acc.cape.is.menace"),
  "For finishing the challenges in the A Minecraft Movie event in 2025.": t("acc.cape.is.yearn"),
  "For playing Bedrock Edition with a Microsoft account.": t("acc.cape.is.common"),
  "Free for every player.": t("acc.cape.is.pan"),
  "Free from the Minecraft Marketplace.": t("acc.cape.is.founders"),
  "From the Copper Age promotions in 2025.": t("acc.cape.is.copper"),
  "For the Spear Mayhem challenge in 2025.": t("acc.cape.is.zombieHorse"),
  "For visiting Minecraft Experience: Moonlight Trail.": t("acc.cape.is.moonlightTrail"),
  "For a quest at TwitchCon Rotterdam in 2026.": t("acc.cape.is.crafter"),
  "For watching Minecraft on Twitch or TikTok in 2026.": t("acc.cape.is.builder"),
  "For pre-ordering Minecraft Dungeons II.": t("acc.cape.is.twisted"),
  "For playing both Minecraft Dungeons games.": t("acc.cape.is.hero"),
  "For watching the launch of Minecraft Dungeons II in 2026.": t("acc.cape.is.aurora"),
  "For a code in Minecraft Dungeons II in December 2026.": t("acc.cape.is.snowGolem"),
  "From the Snowball Showdown event in December 2026.": t("acc.cape.is.pounce"),
};
export const capeSays = (about) => {
  const con = about.match(/^For everyone who went to MINECON (\d+)\.$/);
  if (con) return t("acc.cape.is.minecon", con[1]);
  return Object.hasOwn(SAYS, about) ? SAYS[about] : about;
};
