// The rules of the Two Fighters adventure, written by hand in plain JavaScript for two-fighters-adventure.html, 27 December 2026.
// One function for each rule of Specforge's two examples: 30 rules of the fight and 55 of the shop, under the rules' own IDs.
// The page shows these very functions, and the play runs from them. two_fighters_adventure.py says the same in Python.
// Money is counted in Copper Pieces. A purse is { pp, gp, ep, sp, cp }.
(function (root) {
'use strict';
const KINDS = ['pp', 'gp', 'ep', 'sp', 'cp'];
const PACK = "Explorer's Pack";
const PRICE_LIST = [
  { item: 'Dagger', sort: 'weapon', soldAs: 1, cost: 200, pounds: 1 },
  { item: 'Dart', sort: 'weapon', soldAs: 1, cost: 5, pounds: 0.25 },
  { item: 'Handaxe', sort: 'weapon', soldAs: 1, cost: 500, pounds: 2 },
  { item: 'Longsword', sort: 'weapon', soldAs: 1, cost: 1500, pounds: 3 },
  { item: 'Shortbow', sort: 'weapon', soldAs: 1, cost: 2500, pounds: 2 },
  { item: 'Leather Armor', sort: 'armor', soldAs: 1, cost: 1000, pounds: 10 },
  { item: 'Chain Shirt', sort: 'armor', soldAs: 1, cost: 5000, pounds: 20 },
  { item: 'Chain Mail', sort: 'armor', soldAs: 1, cost: 7500, pounds: 55 },
  { item: 'Shield', sort: 'armor', soldAs: 1, cost: 1000, pounds: 6 },
  { item: 'Arrows', sort: 'gear', soldAs: 20, cost: 100, pounds: 1 },
  { item: 'Quiver', sort: 'gear', soldAs: 1, cost: 100, pounds: 1 },
  { item: 'Backpack', sort: 'gear', soldAs: 1, cost: 200, pounds: 5 },
  { item: 'Bedroll', sort: 'gear', soldAs: 1, cost: 100, pounds: 7 },
  { item: 'Oil', sort: 'gear', soldAs: 1, cost: 10, pounds: 1 },
  { item: 'Rations', sort: 'gear', soldAs: 1, cost: 50, pounds: 2 },
  { item: 'Rope', sort: 'gear', soldAs: 1, cost: 100, pounds: 5 },
  { item: 'Tinderbox', sort: 'gear', soldAs: 1, cost: 50, pounds: 1 },
  { item: 'Torch', sort: 'gear', soldAs: 1, cost: 1, pounds: 1 },
  { item: 'Waterskin', sort: 'gear', soldAs: 1, cost: 20, pounds: 5 },
  { item: PACK, sort: 'gear', soldAs: 1, cost: 1000, pounds: 55 }
];

/* ---------- the shop: coins ---------- */
function shopCoinValues() {
  return { pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 };
}
function shopPurseByKind(coins) {
  const purse = {};
  for (const kind of KINDS) purse[kind] = coins[kind] || 0;
  return purse;
}
function shopCoinsNotThere(purse, handed) {
  return KINDS.some(kind => handed[kind] > purse[kind]);
}
function shopHandedWorth(handed) {
  const worth = shopCoinValues();
  let sum = 0;
  for (const kind of KINDS) sum += handed[kind] * worth[kind];
  return sum;
}
function shopEveryCoinTaken(kind) {
  return ['pp', 'gp', 'ep', 'sp', 'cp'].includes(kind);
}
function shopGivenKinds() {
  return ['gp', 'sp', 'cp'];
}
function shopLargerFirst(worth) {
  const value = shopCoinValues(), given = {};
  for (const kind of shopGivenKinds()) {
    given[kind] = Math.floor(worth / value[kind]);
    worth = worth % value[kind];
  }
  return given;
}
function shopShopHasCoins(given) {
  return true;
}
function shopExchangeEven(handedWorth) {
  return handedWorth;
}
function shopExchangeWhole(worth, into) {
  return Math.floor(worth / shopCoinValues()[into]);
}
function shopExchangeRest(worth, into) {
  return shopLargerFirst(worth % shopCoinValues()[into]);
}
function shopNothingToGive(worth, into) {
  return worth < shopCoinValues()[into];
}

/* ---------- the shop: buying ---------- */
function shopPriceList(item) {
  return PRICE_LIST.find(line => line.item === item) || null;
}
function shopPriceStands(item) {
  return shopPriceList(item).cost;
}
function shopNotOnTheList(item) {
  return shopPriceList(item) === null;
}
function shopNeverRunsOut(item, quantity) {
  return true;
}
function shopAtLeastOne(quantity) {
  return quantity < 1;
}
function shopPriceTimesQuantity(cost, quantity) {
  return cost * quantity;
}
function shopTooLittle(handedWorth, price) {
  return handedWorth < price;
}
function shopPaymentLeaves(purse, handed) {
  const left = {};
  for (const kind of KINDS) left[kind] = purse[kind] - handed[kind];
  return left;
}
function shopChange(handedWorth, price) {
  return handedWorth - price;
}
function shopGoodsArrive(has, item, count) {
  return { ...has, [item]: shopOneCount(has[item] || 0, count) };
}
function shopOneCount(before, more) {
  return before + more;
}
function shopSoldByLot(item, quantity) {
  return item === 'Arrows' ? quantity * 20 : quantity;
}
function shopStorageApart(item) {
  const quivers = 0;
  return quivers;
}
function shopPackContents(item) {
  if (item !== PACK) return null;
  return { Backpack: 1, Bedroll: 1, Oil: 2, Rations: 10, Rope: 1, Tinderbox: 1, Torch: 10, Waterskin: 1 };
}
function shopRationIsADay(rations) {
  const days = rations;
  return days;
}
function shopWaterskinFull() {
  return { full: true, pounds: 5 };
}
function shopNotPutOn(worn, bought) {
  return worn;
}

/* ---------- the shop: selling ---------- */
function shopNotThatMany(count, quantity) {
  return quantity > count;
}
function shopHalfCost(cost) {
  return shopHalfInCopper(cost / 2);
}
function shopHalfInCopper(half) {
  return Math.floor(half);
}
function shopHalfOnce(cost, quantity) {
  return shopHalfCost(cost * quantity);
}
function shopLooseArrows(item, cost) {
  return item === 'Arrows' ? cost / 20 : cost;
}
function shopValuablesFull(worth, quantity) {
  return worth * quantity;
}
function shopNoPrice(thing) {
  if (thing.sort === 'magic item') return true;
  const wanted = ['equipment', 'trade goods', 'valuable'];
  return !wanted.includes(thing.sort) || thing.cost === null;
}
function shopSoldAsNew(price, used) {
  return price;
}
function shopShopBuysAll(quantity) {
  return true;
}
function shopSaleForNothing(price) {
  return price === 0;
}
function shopSalePaid(purse, given) {
  const more = {};
  for (const kind of KINDS) more[kind] = purse[kind] + (given[kind] || 0);
  return more;
}
function shopGoodsLeave(has, item, quantity) {
  const left = { ...has, [item]: has[item] - quantity };
  if (left[item] === 0) delete left[item];
  return left;
}

/* ---------- the shop: weight ---------- */
function shopCoinWeight(coins) {
  return coins / 50;
}
function shopWeightOfAll(fighter) {
  let pounds = 0, coins = 0;
  for (const item of Object.keys(fighter.has)) {
    const line = shopPriceList(item);
    pounds += shopPartsOfAPound(fighter.has[item] * line.pounds / line.soldAs);
  }
  for (const thing of Object.values(fighter.other)) {
    pounds += shopPartsOfAPound(thing.count * thing.pounds);
  }
  for (const kind of KINDS) coins += fighter.purse[kind];
  return pounds + shopPartsOfAPound(shopCoinWeight(coins));
}
function shopPartsOfAPound(pounds) {
  return Math.floor(pounds);
}
function shopCarryLimit(strength) {
  return 15 * strength;
}
function shopOverTheLimit(calledFor, weight, carryLimit) {
  return shopLimitsWhenCalledFor(calledFor) && weight > carryLimit;
}
function shopOverLimitSpeed(over, speed) {
  return over ? Math.min(speed, 5) : speed;
}
function shopHaulLimit(strength) {
  return 30 * strength;
}
function shopTooHeavy(calledFor, before, after, haulLimit) {
  return shopLimitsWhenCalledFor(calledFor) && after > haulLimit && after > before;
}
function shopWeighedAfter(fighterAfter) {
  return shopWeightOfAll(fighterAfter);
}
function shopOverLimitAllowed(weight, haulLimit) {
  return weight <= haulLimit;
}
function shopLimitsWhenCalledFor(calledFor) {
  return calledFor;
}

/* ---------- the shop: every deal ---------- */
function shopRefusedChangesNothing(before) {
  return before;
}
function shopFirstReason(reasons) {
  const order = ['at-least-one', 'not-on-the-list', 'no-price', 'coins-not-there',
    'not-that-many', 'too-little', 'nothing-to-give', 'too-heavy'];
  return order.find(reason => reasons.includes(reason)) || null;
}
function shopOwnPurse(fighters, who) {
  return fighters[who];
}

/* ---------- the fight: turns ---------- */
function fightFirstTurn(one, two) {
  if (one.initiative === two.initiative) return null;
  return one.initiative > two.initiative ? one.name : two.name;
}
function fightTurnOrder(lastTurn, one, two) {
  return lastTurn === one ? two : one;
}
function fightOwnTurn(attacker, whoseTurn) {
  return attacker !== whoseTurn;
}
function fightOutOfAction(attacker) {
  return attacker.unconscious;
}

/* ---------- the fight: Advantage and Disadvantage ---------- */
function fightTwoDice(advantage, disadvantage, first, second) {
  if (advantage && !disadvantage) return Math.max(first, second);
  if (disadvantage && !advantage) return Math.min(first, second);
  return null;
}
function fightCancelOut(advantage, disadvantage, first) {
  return advantage === disadvantage ? first : null;
}
function fightPoisoned(attack) {
  return attack.attacker.poisoned ? ['Disadvantage'] : [];
}
function fightProneAttacker(attack) {
  return attack.attacker.prone ? ['Disadvantage'] : [];
}
function fightProneTarget(attack) {
  if (!attack.target.prone) return [];
  return attack.close ? ['Advantage'] : ['Disadvantage'];
}
function fightRestrained(attack) {
  const gives = [];
  if (attack.target.restrained) gives.push('Advantage');
  if (attack.attacker.restrained) gives.push('Disadvantage');
  return gives;
}
function fightUnconsciousTarget(attack) {
  return attack.target.unconscious ? ['Advantage'] : [];
}
function fightDodge(attack) {
  if (!attack.target.dodging || !attack.seen) return [];
  if (attack.target.restrained || attack.target.unconscious) return [];
  return ['Disadvantage'];
}
function fightDodgeEnds(dodging, ownTurnStarts) {
  return dodging && !ownTurnStarts;
}

/* ---------- the fight: attack rolls ---------- */
function fightReachesArmour(die, attackBonus, armorClass) {
  if (die === 1 || die === 20) return null;
  return die + attackBonus >= armorClass;
}
function fightTwenty(die) {
  return die === 20;
}
function fightOne(die) {
  return die === 1;
}
function fightUnconsciousCritical(attack, hits) {
  return hits && attack.target.unconscious && attack.close;
}

/* ---------- the fight: damage ---------- */
function fightDamageBonus(dice, damageBonus) {
  return Math.max(0, dice + damageBonus);
}
function fightCriticalDice(dice, moreDice, damageBonus) {
  return Math.max(0, dice + moreDice + damageBonus);
}
function fightDamageOrder(attack, damage) {
  const adjusted = Math.max(0, damage - attack.target.takesOff);
  const resisted = fightResistance(attack, adjusted);
  const dealt = fightVulnerability(attack, resisted);
  return { adjusted: adjusted, resisted: resisted, dealt: dealt };
}
function fightResistance(attack, damage) {
  const resists = attack.target.resists;
  if (resists === 'all' || resists === attack.damageKind) return Math.floor(damage / 2);
  return damage;
}
function fightVulnerability(attack, damage) {
  return attack.target.vulnerableTo === attack.damageKind ? damage * 2 : damage;
}
function fightHitPoints(before, damage) {
  return Math.max(0, before - damage);
}

/* ---------- the fight: 0 Hit Points ---------- */
function fightMonsterDies(fighter, damage) {
  return fighter.monster && damage >= fighter.hitPoints;
}
function fightFallsUnconscious(fighter, damage) {
  if (fighter.monster || fighter.hitPoints === 0) return false;
  const leftOver = damage - fighter.hitPoints;
  return leftOver >= 0 && leftOver < fighter.hitPointMaximum;
}
function fightMassiveDamage(fighter, damage) {
  if (fighter.monster || fighter.hitPoints === 0) return false;
  const leftOver = damage - fighter.hitPoints;
  return leftOver >= fighter.hitPointMaximum;
}
function fightRollAtZero(fighter) {
  return fighter.hitPoints === 0 && !fighter.stable && !fighter.dead;
}
function fightRollAtZeroCounts(die) {
  if (die === 1 || die === 20) return { successes: 0, failures: 0 };
  return die >= 10 ? { successes: 1, failures: 0 } : { successes: 0, failures: 1 };
}
function fightThreeRolls(successes, failures) {
  if (successes >= 3) return { stable: true, dead: false, successes: 0, failures: 0 };
  return { stable: false, dead: failures >= 3, successes: successes, failures: failures };
}
function fightThreeRollsCleared() {
  return { successes: 0, failures: 0 };
}
function fightOneOrTwentyAtZero(die) {
  if (die === 1) return { failures: 2, hitPoints: 0, wakes: false };
  if (die === 20) return { failures: 0, hitPoints: 1, wakes: true };
  return { failures: 0, hitPoints: 0, wakes: false };
}
function fightDamageAtZero(fighter, damage, critical) {
  if (fighter.monster || fighter.hitPoints > 0 || fighter.dead) return null;
  const dead = damage >= fighter.hitPointMaximum;
  if (fighter.stable || damage === 0) return { dead: dead, failures: 0 };
  return { dead: dead, failures: critical ? 2 : 1 };
}
function fightHealing(fighter, amount) {
  return Math.min(fighter.hitPoints + amount, fighter.hitPointMaximum);
}

/* ---------- each rule: its ID, where it comes from, plain words, and its function or functions above ---------- */
const DOC = 'From the open rules document', CHOICE = 'Our choice, where the document leaves it open', OURS = 'Ours: plain sense';
const RULES = [
  ['BR-fight.first-turn', DOC, 'The fighter with the higher Initiative has the first turn.', fightFirstTurn],
  ['BR-fight.turn-order', DOC, 'Then the fighters take turns, always in the same order.', fightTurnOrder],
  ['BR-fight.own-turn', DOC, 'You attack on your own turn only.', fightOwnTurn],
  ['BR-fight.out-of-action', DOC, 'An Unconscious fighter cannot attack.', fightOutOfAction],
  ['BR-fight.two-dice', DOC, 'With Advantage the higher of two dice counts. With Disadvantage the lower.', fightTwoDice],
  ['BR-fight.cancel-out', DOC, 'With both, or with neither, one die is rolled, however many reasons there are.', fightCancelOut],
  ['BR-fight.poisoned', DOC, 'A Poisoned fighter attacks with Disadvantage.', fightPoisoned],
  ['BR-fight.prone-attacker', DOC, 'A Prone fighter attacks with Disadvantage.', fightProneAttacker],
  ['BR-fight.prone-target', DOC, 'Against a Prone target: Advantage from within 5 feet, Disadvantage from further off.', fightProneTarget],
  ['BR-fight.restrained', DOC, 'Attacks against a Restrained fighter have Advantage. Their own have Disadvantage.', fightRestrained],
  ['BR-fight.unconscious-target', DOC, 'Attacks against an Unconscious target have Advantage.', fightUnconsciousTarget],
  ['BR-fight.dodge', DOC, 'Attacks against a fighter who took the Dodge action have Disadvantage, if they see the attacker. Being Restrained or Unconscious ends that, and so does the start of their next turn.', fightDodge, fightDodgeEnds],
  ['BR-fight.reaches-armour', DOC, 'On a 2 to 19, the attack hits if the die plus the attack bonus reaches the Armor Class. Equal is enough.', fightReachesArmour],
  ['BR-fight.twenty', DOC, 'A 20 on the die always hits, and is a Critical Hit.', fightTwenty],
  ['BR-fight.one', DOC, 'A 1 on the die always misses.', fightOne],
  ['BR-fight.unconscious-critical', DOC, 'Any hit on an Unconscious target from within 5 feet is a Critical Hit.', fightUnconsciousCritical],
  ['BR-fight.damage-bonus', DOC, 'Damage is the damage die plus the damage bonus, and never below 0.', fightDamageBonus],
  ['BR-fight.critical-dice', DOC, 'On a Critical Hit the damage die is rolled twice. The bonus is added once.', fightCriticalDice],
  ['BR-fight.damage-order', DOC, 'First take off what the target takes off all damage, then halve, then double.', fightDamageOrder],
  ['BR-fight.resistance', DOC, 'Resistance halves the damage, rounding down.', fightResistance],
  ['BR-fight.vulnerability', DOC, 'Vulnerability doubles the damage.', fightVulnerability],
  ['BR-fight.hit-points', DOC, 'Damage is taken off the Hit Points, which never go below 0.', fightHitPoints],
  ['BR-fight.monster-dies', DOC, 'A monster dies at 0 Hit Points.', fightMonsterDies],
  ['BR-fight.falls-unconscious', DOC, 'A player character brought to 0 falls Unconscious and Prone, if the damage left over is less than their Hit Point maximum.', fightFallsUnconscious],
  ['BR-fight.massive-damage', DOC, 'A player character brought to 0 is dead if the damage left over is at least their Hit Point maximum.', fightMassiveDamage],
  ['BR-fight.roll-at-zero', DOC, 'At 0 Hit Points, neither Stable nor dead, a turn starts with a Death Saving Throw. 10 or more is a success, less is a failure.', fightRollAtZero, fightRollAtZeroCounts],
  ['BR-fight.three-rolls', DOC, 'Three successes make a fighter Stable. Three failures, and they are dead. Both counts go back to 0 when they are Stable or regain Hit Points.', fightThreeRolls, fightThreeRollsCleared],
  ['BR-fight.one-or-twenty-at-zero', DOC, 'On a Death Saving Throw a 1 counts as two failures. A 20 brings back 1 Hit Point, and the fighter wakes.', fightOneOrTwentyAtZero],
  ['BR-fight.damage-at-zero', DOC, 'Damage at 0 Hit Points is one failure, or two from a Critical Hit. As much as the Hit Point maximum, and they are dead.', fightDamageAtZero],
  ['BR-fight.healing', DOC, 'Healing adds Hit Points, never above the maximum.', fightHealing],

  ['BR-shop.coin-values', DOC, 'In Copper Pieces: a Silver Piece is worth 10, an Electrum Piece 50, a Gold Piece 100, a Platinum Piece 1,000.', shopCoinValues],
  ['BR-shop.purse-by-kind', OURS, 'A purse keeps a count of each of the five kinds of coin.', shopPurseByKind],
  ['BR-shop.coins-not-there', OURS, 'You cannot hand over a coin you do not have, whatever the rest is worth.', shopCoinsNotThere],
  ['BR-shop.handed-worth', DOC, 'Coins handed over are counted together, each at its worth.', shopHandedWorth],
  ['BR-shop.every-coin-taken', CHOICE, 'The shop takes all five kinds of coin, mixed as you like.', shopEveryCoinTaken],
  ['BR-shop.given-kinds', CHOICE, 'Coins that the shop gives are gold, silver and copper only.', shopGivenKinds],
  ['BR-shop.larger-first', CHOICE, 'The shop gives as many Gold Pieces as fit, then silver, then copper.', shopLargerFirst],
  ['BR-shop.shop-has-coins', CHOICE, 'The shop always has the coins it is to give.', shopShopHasCoins],
  ['BR-shop.exchange-even', CHOICE, 'Changing coins costs nothing. The same worth comes back.', shopExchangeEven],
  ['BR-shop.exchange-whole', CHOICE, 'The shop gives as many whole coins of the kind asked for as fit.', shopExchangeWhole],
  ['BR-shop.exchange-rest', CHOICE, 'What is left of an exchange comes back in smaller coins.', shopExchangeRest],
  ['BR-shop.nothing-to-give', CHOICE, 'If the coins are worth less than one coin of the kind asked for, the exchange is refused.', shopNothingToGive],
  ['BR-shop.price-list', DOC, 'The shop sells the twenty items of its list, at the cost and weight that stand there.', shopPriceList],
  ['BR-shop.price-stands', CHOICE, 'The cost in the list is the price. No bargaining.', shopPriceStands],
  ['BR-shop.not-on-the-list', OURS, 'What is not on the list is not sold.', shopNotOnTheList],
  ['BR-shop.never-runs-out', CHOICE, 'The shop never runs out of anything on its list.', shopNeverRunsOut],
  ['BR-shop.at-least-one', OURS, 'A deal is about at least one item.', shopAtLeastOne],
  ['BR-shop.price-times-quantity', DOC, 'Several of an item cost the price of one, times the number.', shopPriceTimesQuantity],
  ['BR-shop.too-little', DOC, 'Coins worth less than the price are refused. No credit.', shopTooLittle],
  ['BR-shop.payment-leaves', DOC, 'Every coin handed over leaves the purse, kind by kind.', shopPaymentLeaves],
  ['BR-shop.change', CHOICE, 'What was paid too much comes back, to the last Copper Piece.', shopChange],
  ['BR-shop.goods-arrive', DOC, 'What was bought is added to what the fighter has.', shopGoodsArrive],
  ['BR-shop.one-count', OURS, 'More of the same item raises the one count of it.', shopOneCount],
  ['BR-shop.sold-by-lot', CHOICE, 'Arrows are sold by the 20.', shopSoldByLot],
  ['BR-shop.storage-apart', DOC, 'No Quiver comes with the Arrows.', shopStorageApart],
  ['BR-shop.pack-contents', CHOICE, 'An Explorer’s Pack turns into its contents when it is bought.', shopPackContents],
  ['BR-shop.ration-is-a-day', CHOICE, 'One Rations is the food of one day.', shopRationIsADay],
  ['BR-shop.waterskin-full', CHOICE, 'A Waterskin is sold full, and weighs 5 pounds.', shopWaterskinFull],
  ['BR-shop.not-put-on', DOC, 'Armor or a Shield that is bought is not put on. It is among the fighter’s things only.', shopNotPutOn],
  ['BR-shop.not-that-many', OURS, 'You cannot sell more than you have.', shopNotThatMany],
  ['BR-shop.half-cost', DOC, 'The shop pays half of what equipment costs.', shopHalfCost],
  ['BR-shop.half-in-copper', CHOICE, 'Half a Copper Piece is dropped, and no more than that.', shopHalfInCopper],
  ['BR-shop.half-once', CHOICE, 'Things sold together are halved together, and rounded once.', shopHalfOnce],
  ['BR-shop.loose-arrows', CHOICE, 'Arrows are sold back singly. One has a cost of 5 Copper Pieces.', shopLooseArrows],
  ['BR-shop.valuables-full', DOC, 'For trade goods and valuables the shop pays the whole worth.', shopValuablesFull],
  ['BR-shop.no-price', CHOICE, 'The shop buys no magic items, and nothing without a cost.', shopNoPrice],
  ['BR-shop.sold-as-new', CHOICE, 'New or used, the shop pays the same.', shopSoldAsNew],
  ['BR-shop.shop-buys-all', CHOICE, 'The shop wants whatever equipment, trade goods or valuables it is offered, in any number.', shopShopBuysAll],
  ['BR-shop.sale-for-nothing', CHOICE, 'A sale that comes to 0 still goes through, and pays nothing.', shopSaleForNothing],
  ['BR-shop.sale-paid', DOC, 'What the shop pays goes into the purse.', shopSalePaid],
  ['BR-shop.goods-leave', DOC, 'What was sold is taken off the count.', shopGoodsLeave],
  ['BR-shop.coin-weight', DOC, 'Fifty coins of any kind weigh a pound.', shopCoinWeight],
  ['BR-shop.weight-of-all', CHOICE, 'Everything counts as weight: every thing and every coin.', shopWeightOfAll],
  ['BR-shop.parts-of-a-pound', CHOICE, 'Each item’s weight is rounded down to whole pounds by itself, and so are the coins. Then they are added.', shopPartsOfAPound],
  ['BR-shop.carry-limit', DOC, 'The most a fighter can carry is 15 pounds times their Strength.', shopCarryLimit],
  ['BR-shop.over-the-limit', DOC, 'A fighter with more weight than they can carry is over the limit. Exactly the most is still carried.', shopOverTheLimit],
  ['BR-shop.over-limit-speed', DOC, 'Over the limit, Speed is at most 5 feet.', shopOverLimitSpeed],
  ['BR-shop.haul-limit', DOC, 'The most a fighter can drag, lift or push is 30 pounds times their Strength.', shopHaulLimit],
  ['BR-shop.too-heavy', CHOICE, 'A deal is refused if it leaves more weight than the fighter can drag, and more than before.', shopTooHeavy],
  ['BR-shop.weighed-after', CHOICE, 'Weight is taken after the whole deal, with the coins gone and come.', shopWeighedAfter],
  ['BR-shop.over-limit-allowed', CHOICE, 'A deal that leaves a fighter over the limit, but able to drag it all, goes through.', shopOverLimitAllowed],
  ['BR-shop.refused-changes-nothing', OURS, 'A refused deal changes nothing.', shopRefusedChangesNothing],
  ['BR-shop.first-reason', CHOICE, 'When there are several reasons to refuse, only the first is given, in a fixed order.', shopFirstReason],
  ['BR-shop.own-purse', OURS, 'A deal uses the purse and the things of the fighter who makes it, and nobody else’s.', shopOwnPurse],
  ['BR-shop.limits-when-called-for', DOC, 'The limits on carrying count only when the person running the game has called for them.', shopLimitsWhenCalledFor]
].map(([id, from, words, ...run]) => ({ id: id, from: from, words: words, run: run }));

/* ---------- how the rules are put together: a deal ---------- */
// Every step asks rules through ask(), and notes in a log which rule said what. A note without words means: asked, and it changed nothing.
const watch = { call: null };
function ask(rule, ...given) {
  const answer = rule(...given);
  if (watch.call) watch.call(rule, given, answer);
  return answer;
}
const COIN = { pp: 'Platinum', gp: 'Gold', ep: 'Electrum', sp: 'Silver', cp: 'Copper' };
function coinsSaid(coins) {
  const list = KINDS.filter(kind => coins[kind]).map(kind => coins[kind].toLocaleString('en') + ' ' + COIN[kind]);
  if (!list.length) return 'no coins';
  const total = KINDS.reduce((sum, kind) => sum + (coins[kind] || 0), 0);
  return list.join(', ') + (total === 1 ? ' Piece' : ' Pieces');
}
function costSaid(copper) {
  return copper === 0 ? 'nothing' : coinsSaid({ gp: Math.floor(copper / 100), sp: Math.floor(copper % 100 / 10), cp: copper % 10 });
}
function pounds(n) { return n.toLocaleString('en') + (n === 1 ? ' pound' : ' pounds'); }
function newFighter(set) {
  return { strength: 16, speed: 30, has: {}, other: {}, ...set, purse: ask(shopPurseByKind, set.purse || {}) };
}
// Where a fighter stands: weight, limits, Speed.
function standing(fighter, calledFor) {
  const weight = ask(shopWeightOfAll, fighter), carryLimit = ask(shopCarryLimit, fighter.strength);
  const over = ask(shopOverTheLimit, calledFor, weight, carryLimit);
  return { weight: weight, carryLimit: carryLimit, haulLimit: ask(shopHaulLimit, fighter.strength), over: over, speed: ask(shopOverLimitSpeed, over, fighter.speed) };
}
const DEALS = {
  buy(fighter, deal, note) {
    const handed = ask(shopPurseByKind, deal.handsOver), wrong = [], out = {};
    if (ask(shopAtLeastOne, deal.quantity)) wrong.push('at-least-one');
    if (ask(shopNotOnTheList, deal.item)) return { wrong: wrong.concat('not-on-the-list') };
    if (ask(shopCoinsNotThere, fighter.purse, handed)) wrong.push('coins-not-there');
    const cost = ask(shopPriceStands, deal.item), worth = ask(shopHandedWorth, handed);
    out.price = ask(shopPriceTimesQuantity, cost, deal.quantity);
    note('price-list', deal.item + ' costs ' + costSaid(cost) + (ask(shopPriceList, deal.item).soldAs > 1 ? ' for 20.' : '.')); note('price-stands');
    if (deal.quantity > 1) note('price-times-quantity', deal.quantity.toLocaleString('en') + ' times that is ' + costSaid(out.price) + '.');
    note('handed-worth', 'Handed over: ' + coinsSaid(handed) + ', worth ' + costSaid(worth) + '.'); note('coin-values');
    KINDS.filter(kind => handed[kind]).forEach(kind => ask(shopEveryCoinTaken, kind)); note('every-coin-taken');
    if (ask(shopTooLittle, worth, out.price)) wrong.push('too-little');
    if (wrong.length) return { wrong: wrong };
    let purse = ask(shopPaymentLeaves, fighter.purse, handed), has = fighter.has;
    note('payment-leaves', coinsSaid(handed) + ' left the purse.');
    const back = ask(shopChange, worth, out.price);
    out.given = ask(shopLargerFirst, back); ask(shopShopHasCoins, out.given);
    if (back) { note('change', costSaid(back) + ' too much was paid, and comes back.'); note('larger-first', 'It comes as ' + coinsSaid(out.given) + '.'); ask(shopGivenKinds); note('given-kinds'); note('shop-has-coins'); }
    purse = ask(shopSalePaid, purse, out.given);
    ask(shopNeverRunsOut, deal.item, deal.quantity); note('never-runs-out');
    const inside = ask(shopPackContents, deal.item), lot = ask(shopSoldByLot, deal.item, deal.quantity);
    const arrives = {}; if (inside) for (const item of Object.keys(inside)) arrives[item] = inside[item] * deal.quantity; else arrives[deal.item] = lot;
    for (const item of Object.keys(arrives)) { if (has[item]) note('one-count', 'Now ' + (has[item] + arrives[item]).toLocaleString('en') + ' of ' + item + '.'); has = ask(shopGoodsArrive, has, item, arrives[item]); }
    if (inside) note('pack-contents', 'Out come: ' + Object.keys(arrives).map(item => arrives[item] + ' ' + item).join(', ') + '.', true);
    else if (lot !== deal.quantity) note('sold-by-lot', lot.toLocaleString('en') + ' Arrows arrive.', true);
    else note('goods-arrive', lot.toLocaleString('en') + ' ' + deal.item + ' arrived.', true);
    if (deal.item === 'Arrows') { ask(shopStorageApart, deal.item); note('storage-apart', 'The Quiver is sold apart.'); }
    if (ask(shopPriceList, deal.item).sort === 'armor') { ask(shopNotPutOn, 'as before', deal.item); note('not-put-on', 'It is carried, and not worn.'); }
    if (arrives.Rations) note('ration-is-a-day', 'Food for ' + ask(shopRationIsADay, has.Rations).toLocaleString('en') + (has.Rations === 1 ? ' day.' : ' days.'));
    if (arrives.Waterskin) { ask(shopWaterskinFull); note('waterskin-full', 'It is full.'); }
    out.after = { ...fighter, purse: purse, has: has };
    return out;
  },
  sell(fighter, deal, note) {
    const line = ask(shopPriceList, deal.item), mine = fighter.other[deal.item], wrong = [], q = deal.quantity;
    const thing = mine || (line ? { sort: 'equipment', cost: line.cost, count: fighter.has[deal.item] || 0 } : { sort: 'other', cost: null, count: 0 });
    if (ask(shopAtLeastOne, q)) wrong.push('at-least-one');
    if (ask(shopNoPrice, thing)) wrong.push('no-price');
    if (ask(shopNotThatMany, thing.count, q)) wrong.push('not-that-many');
    if (wrong.length) return { wrong: wrong };
    ask(shopShopBuysAll, q); note('shop-buys-all');
    let price;
    if (thing.sort === 'equipment') {
      const one = ask(shopLooseArrows, deal.item, thing.cost), whole = one * q;
      if (deal.item === 'Arrows') note('loose-arrows', 'One Arrow has a cost of ' + costSaid(one) + '.');
      price = ask(shopHalfOnce, one, q); ask(shopHalfCost, whole); ask(shopHalfInCopper, whole / 2);
      note('half-cost', 'Half of ' + costSaid(whole) + ' is ' + (whole === 1 ? 'half a Copper Piece' : costSaid(Math.floor(whole / 2))) + (whole % 2 && whole > 1 ? ' and a half' : '') + '.', true);
      if (q > 1) note('half-once', 'All ' + q.toLocaleString('en') + ' are halved together.');
      if (whole % 2) note('half-in-copper', 'The half Copper Piece is dropped.');
    } else { price = ask(shopValuablesFull, thing.cost, q); note('valuables-full', 'The whole worth is paid: ' + costSaid(price) + '.', true); }
    ask(shopSoldAsNew, price, true); note('sold-as-new');
    if (ask(shopSaleForNothing, price)) note('sale-for-nothing', 'It goes, and no coin comes.', true);
    const given = ask(shopLargerFirst, price), after = { ...fighter, purse: ask(shopSalePaid, fighter.purse, given) };
    ask(shopShopHasCoins, given); note('shop-has-coins');
    if (price) { note('sale-paid', coinsSaid(given) + ' went into the purse.'); note('larger-first'); ask(shopGivenKinds); note('given-kinds'); }
    if (mine) { const left = ask(shopGoodsLeave, { [deal.item]: mine.count }, deal.item, q); after.other = { ...fighter.other }; if (left[deal.item]) after.other[deal.item] = { ...mine, count: left[deal.item] }; else delete after.other[deal.item]; }
    else after.has = ask(shopGoodsLeave, fighter.has, deal.item, q);
    note('goods-leave', q.toLocaleString('en') + ' ' + deal.item + ' went. ' + (thing.count - q ? (thing.count - q).toLocaleString('en') + ' left.' : 'None left.'));
    return { price: price, given: given, after: after };
  },
  exchange(fighter, deal, note) {
    const handed = ask(shopPurseByKind, deal.handsOver), wrong = [];
    if (ask(shopCoinsNotThere, fighter.purse, handed)) wrong.push('coins-not-there');
    const worth = ask(shopExchangeEven, ask(shopHandedWorth, handed));
    note('handed-worth', 'Handed over: ' + coinsSaid(handed) + ', worth ' + costSaid(worth) + '.'); note('coin-values');
    KINDS.filter(kind => handed[kind]).forEach(kind => ask(shopEveryCoinTaken, kind)); note('every-coin-taken');
    if (ask(shopNothingToGive, worth, deal.into)) wrong.push('nothing-to-give');
    if (wrong.length) return { wrong: wrong };
    const whole = ask(shopExchangeWhole, worth, deal.into), rest = ask(shopExchangeRest, worth, deal.into);
    const given = ask(shopSalePaid, ask(shopPurseByKind, rest), { [deal.into]: whole });
    ask(shopShopHasCoins, given); note('shop-has-coins');
    note('exchange-whole', coinsSaid({ [deal.into]: whole }) + (whole === 1 ? ' fits.' : ' fit.'), true); note('exchange-even', 'The shop keeps nothing.');
    if (KINDS.some(kind => rest[kind])) { note('exchange-rest', 'The rest comes back as ' + coinsSaid(rest) + '.'); note('larger-first'); note('given-kinds'); }
    note('payment-leaves', coinsSaid(handed) + ' left the purse.');
    return { given: given, after: { ...fighter, purse: ask(shopSalePaid, ask(shopPaymentLeaves, fighter.purse, handed), given) } };
  }
};
const REFUSED = {
  'at-least-one': 'The number asked for is below 1.', 'not-on-the-list': 'The shop does not sell this.', 'no-price': 'The shop does not buy this.',
  'coins-not-there': 'Those coins are not in the purse.', 'not-that-many': 'Ash does not have that many.', 'too-little': 'The coins handed over are worth less than the price.',
  'nothing-to-give': 'They are worth less than one coin of the kind asked for.'
};
// One deal. Gives back what came of it, all the fighters after it, where the fighter now stands, and the log.
function makeDeal(fighters, who, calledFor, deal) {
  const log = [], note = (rule, says, key) => log.push({ id: 'BR-shop.' + rule, says: says || '', key: !!key });
  const fighter = ask(shopOwnPurse, fighters, who), before = standing(fighter, calledFor);
  const did = DEALS[deal.do](fighter, deal, note);
  let wrong = did.wrong || [], why = REFUSED;
  if (did.after) {
    const weight = ask(shopWeighedAfter, did.after);
    if (ask(shopTooHeavy, calledFor, before.weight, weight, before.haulLimit)) { wrong = ['too-heavy']; why = { 'too-heavy': 'It would be ' + pounds(weight) + ' in all. The most is ' + pounds(before.haulLimit) + '.' }; }
  }
  const refused = ask(shopFirstReason, wrong);
  if (refused) {
    const stays = ask(shopRefusedChangesNothing, fighter), out = [{ id: 'BR-shop.' + refused, says: why[refused], key: true }];
    if (refused === 'too-heavy') out.push({ id: 'BR-shop.haul-limit', says: '30 times ' + fighter.strength + ' is ' + before.haulLimit + '.' }, { id: 'BR-shop.weighed-after', says: '' });
    if (wrong.length > 1) out.push({ id: 'BR-shop.first-reason', says: 'There was more than one reason. This one comes first.' });
    out.push({ id: 'BR-shop.refused-changes-nothing', says: 'Purse and things are as they were.' });
    return { refused: refused, fighters: { ...fighters, [who]: stays }, now: before, log: out };
  }
  const now = standing(did.after, calledFor);
  note('weighed-after'); note('coin-weight'); note('parts-of-a-pound'); note('own-purse'); note('limits-when-called-for');
  note('weight-of-all', 'All together now: ' + pounds(now.weight) + '.');
  if (now.over) {
    log.forEach(line => { line.key = false; });
    note('carry-limit', '15 times ' + fighter.strength + ' is ' + pounds(now.carryLimit) + '.');
    note('over-the-limit', pounds(now.weight) + ' is more than ' + now.carryLimit + '.', true); note('over-limit-speed', 'Speed is now ' + now.speed + ' feet.');
    if (now.weight <= now.haulLimit) { ask(shopOverLimitAllowed, now.weight, now.haulLimit); note('over-limit-allowed', 'It went through all the same. Ash drags it.'); }
  } else if (before.over) note('over-limit-speed', 'No longer over the limit. Speed is ' + now.speed + ' feet again.', true);
  return { price: did.price, given: did.given, fighters: { ...fighters, [who]: did.after }, now: now, log: log };
}

/* ---------- how the rules are put together: the fight ---------- */
const FIGHTERS = {
  ash: { name: 'ash', monster: false, initiative: 17, armour: 15, attackBonus: 5, damageBonus: 3, hitPoints: 20, hitPointMaximum: 20 },
  brute: { name: 'brute', monster: true, initiative: 12, armour: 13, attackBonus: 6, damageBonus: 6, hitPoints: 11, hitPointMaximum: 11 }
};
const CALM = { resists: 'nothing', vulnerableTo: 'nothing', takesOff: 0, poisoned: false, prone: false, restrained: false, dodging: false, unconscious: false, stable: false, dead: false, successes: 0, failures: 0 };
const NAME = { ash: 'Ash', brute: 'Brute' };
function newFight(ash, brute) { return { ash: { ...CALM, ...FIGHTERS.ash, ...ash }, brute: { ...CALM, ...FIGHTERS.brute, ...brute }, turn: null }; }
function newAttack(by, set) { return { by: by, on: by === 'ash' ? 'brute' : 'ash', close: true, seen: true, damageKind: 'slashing', advantage: false, disadvantage: false, critical: false, ...set }; }
function seenBy(fight, attack) { return { ...attack, attacker: fight[attack.by], target: fight[attack.on] }; }
function fightNote(log) { return (rule, says, key) => log.push({ id: 'BR-fight.' + rule, says: says || '', key: !!key }); }

function begin(fight, log) {
  const first = ask(fightFirstTurn, fight.ash, fight.brute);
  fightNote(log)('first-turn', 'Ash has Initiative ' + fight.ash.initiative + ', Brute ' + fight.brute.initiative + '. ' + NAME[first] + ' goes first.', true);
  return { ...fight, turn: first };
}
function nextTurn(fight, log) {
  const note = fightNote(log), turn = ask(fightTurnOrder, fight.turn, 'ash', 'brute'), next = { ...fight, turn: turn };
  note('turn-order', 'Now it is ' + NAME[turn] + '’s turn.');
  for (const who of ['ash', 'brute']) {
    const dodging = ask(fightDodgeEnds, fight[who].dodging, who === turn);
    if (dodging !== fight[who].dodging) { next[who] = { ...fight[who], dodging: dodging }; note('dodge', NAME[who] + '’s turn starts, so the Dodge is over.'); }
  }
  return next;
}
// The attack is started: refused, or with the reasons for Advantage and Disadvantage counted.
function startAttack(fight, attack, log) {
  const note = fightNote(log), whole = seenBy(fight, attack);
  if (ask(fightOwnTurn, attack.by, fight.turn)) { note('own-turn', 'It is ' + NAME[fight.turn] + '’s turn.', true); return { ...attack, refused: 'own-turn' }; }
  if (ask(fightOutOfAction, whole.attacker)) { note('out-of-action', NAME[attack.by] + ' is Unconscious.', true); return { ...attack, refused: 'out-of-action' }; }
  const next = { ...attack };
  for (const [name, rule] of [['poisoned', fightPoisoned], ['prone-attacker', fightProneAttacker], ['prone-target', fightProneTarget], ['restrained', fightRestrained], ['unconscious-target', fightUnconsciousTarget], ['dodge', fightDodge]]) {
    const gives = ask(rule, whole);
    if (gives.includes('Advantage')) next.advantage = true;
    if (gives.includes('Disadvantage')) next.disadvantage = true;
    if (gives.length) note(name, 'It gives ' + gives.join(' and ') + '.');
  }
  return next;
}
function rollAttack(attack, first, second, log) {
  const note = fightNote(log), two = ask(fightTwoDice, attack.advantage, attack.disadvantage, first, second), one = ask(fightCancelOut, attack.advantage, attack.disadvantage, first);
  if (two !== null) note('two-dice', 'The dice show ' + first + ' and ' + second + '. The ' + two + ' counts.');
  else note('cancel-out', (attack.advantage ? 'Both apply, so one die: ' : 'One die: ') + first + '.');
  return { ...attack, die: two === null ? one : two };
}
function judgeAttack(fight, attack, log) {
  const note = fightNote(log), whole = seenBy(fight, attack), a = whole.attacker, t = whole.target, next = { ...attack }, sum = attack.die + a.attackBonus;
  if (ask(fightTwenty, attack.die)) { next.lands = next.critical = true; note('twenty', 'A 20: a Critical Hit.', true); }
  else if (ask(fightOne, attack.die)) { next.lands = false; note('one', 'A 1: a miss.', true); }
  else { next.lands = ask(fightReachesArmour, attack.die, a.attackBonus, t.armour); note('reaches-armour', attack.die + ' plus ' + a.attackBonus + ' is ' + sum + ', against Armor Class ' + t.armour + ': ' + (next.lands ? 'a hit.' : 'a miss.'), true); }
  if (ask(fightUnconsciousCritical, whole, next.lands)) { next.critical = true; note('unconscious-critical', NAME[attack.on] + ' is Unconscious, so the hit is a Critical Hit.'); }
  return next;
}
function rollDamage(fight, attack, dice, moreDice, log) {
  const note = fightNote(log), whole = seenBy(fight, attack), bonus = whole.attacker.damageBonus, next = { ...attack };
  if (attack.critical) { next.rolled = ask(fightCriticalDice, dice, moreDice, bonus); note('critical-dice', dice + ' plus ' + moreDice + ' plus ' + bonus + ' is ' + next.rolled + '.'); }
  else { next.rolled = ask(fightDamageBonus, dice, bonus); note('damage-bonus', dice + ' plus ' + bonus + ' is ' + next.rolled + '.'); }
  Object.assign(next, ask(fightDamageOrder, whole, next.rolled));
  ask(fightResistance, whole, next.adjusted); ask(fightVulnerability, whole, next.resisted); note('damage-order');
  if (next.resisted !== next.adjusted) note('resistance', next.adjusted + ' halved is ' + next.resisted + '.');
  if (next.dealt !== next.resisted) note('vulnerability', next.resisted + ' doubled is ' + next.dealt + '.');
  return next;
}
function takeDamage(fighter, damage, critical, log) {
  const note = fightNote(log), name = NAME[fighter.name], next = { ...fighter, hitPoints: ask(fightHitPoints, fighter.hitPoints, damage) }, left = damage - fighter.hitPoints;
  note('hit-points', name + ' goes from ' + fighter.hitPoints + ' to ' + next.hitPoints + '.');
  if (ask(fightMonsterDies, fighter, damage)) { next.dead = true; note('monster-dies', name + ' is dead.', true); }
  if (ask(fightFallsUnconscious, fighter, damage)) { next.unconscious = next.prone = true; note('falls-unconscious', name + ' falls Unconscious and Prone. Left over: ' + left + '.', true); }
  if (ask(fightMassiveDamage, fighter, damage)) { next.dead = true; note('massive-damage', left + ' is left over, and the maximum is ' + fighter.hitPointMaximum + '. ' + name + ' is dead.', true); }
  const atZero = ask(fightDamageAtZero, fighter, damage, critical);
  if (atZero && (atZero.dead || atZero.failures)) {
    next.failures += atZero.failures; next.dead = atZero.dead; note('damage-at-zero', (atZero.failures === 2 ? 'Two failures. ' : atZero.failures ? 'One failure. ' : '') + 'Failures so far: ' + next.failures + '.' + (atZero.dead ? ' And as much as the maximum: dead.' : ''), true);
    if (ask(fightThreeRolls, 0, next.failures).dead && atZero.failures) { next.dead = true; note('three-rolls', 'Three failures: ' + name + ' is dead.', true); }
  }
  return next;
}
function rollAtZero(fighter, die, log) {
  const note = fightNote(log), name = NAME[fighter.name];
  if (!ask(fightRollAtZero, fighter)) { note('roll-at-zero', 'No Death Saving Throw is due.', true); return { ...fighter, refused: 'roll-at-zero' }; }
  const counts = ask(fightRollAtZeroCounts, die), special = ask(fightOneOrTwentyAtZero, die);
  if (special.wakes) { note('one-or-twenty-at-zero', 'A 20: ' + name + ' wakes with 1 Hit Point.', true); note('three-rolls', 'Both counts go back to 0.'); return { ...fighter, hitPoints: special.hitPoints, unconscious: false, ...ask(fightThreeRollsCleared) }; }
  if (special.failures) note('one-or-twenty-at-zero', 'A 1: two failures.', true); else note('roll-at-zero', 'The die shows ' + die + ': a ' + (counts.successes ? 'success.' : 'failure.'), true);
  const now = ask(fightThreeRolls, fighter.successes + counts.successes, fighter.failures + counts.failures + special.failures);
  if (now.stable) note('three-rolls', 'The third success: ' + name + ' is Stable.', true); else if (now.dead) note('three-rolls', 'Three failures: ' + name + ' is dead.', true);
  return { ...fighter, ...now };
}
function heal(fighter, amount, log) {
  const next = { ...fighter, hitPoints: ask(fightHealing, fighter, amount) };
  fightNote(log)('healing', 'Hit Points are now ' + next.hitPoints + '.', true);
  return amount > 0 ? { ...next, ...ask(fightThreeRollsCleared) } : next;
}

const GLUE = [ask, standing, DEALS.buy, DEALS.sell, DEALS.exchange, makeDeal, begin, nextTurn, startAttack, rollAttack, judgeAttack, rollDamage, takeDamage, rollAtZero];
const api = { RULES, PRICE_LIST, KINDS, COIN, FIGHTERS, GLUE, watch, coinsSaid, costSaid, newFighter, standing, makeDeal, newFight, newAttack, begin, nextTurn, startAttack, rollAttack, judgeAttack, rollDamage, takeDamage, rollAtZero, heal };
if (typeof module !== 'undefined') module.exports = api; else root.Adventure = api;
}(this));
