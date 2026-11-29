import { chooseBotMove } from "./bot.js";

self.onmessage = ({ data: { match, difficulty } }) => {
  self.postMessage(chooseBotMove(match, difficulty));
};
