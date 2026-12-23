// The marks of the sites a profile links to, in one color. The site's name always stands beside one, or in its label.
import { icon } from "./_dom.js";
import youtube from "../icons/sites/youtube.svg";
import twitch from "../icons/sites/twitch.svg";
import tiktok from "../icons/sites/tiktok.svg";
import instagram from "../icons/sites/instagram.svg";
import x from "../icons/sites/x.svg";
import bluesky from "../icons/sites/bluesky.svg";
import discord from "../icons/sites/discord.svg";
import github from "../icons/sites/github.svg";
import modrinth from "../icons/sites/modrinth.svg";

const marks = { youtube, twitch, tiktok, instagram, x, bluesky, discord, github, modrinth };
export const siteMark = (site) => (Object.hasOwn(marks, site) ? icon(marks[site]) : null);
