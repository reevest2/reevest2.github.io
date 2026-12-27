# The rules of the Two Fighters adventure, in Python: a line-for-line twin of two-fighters-adventure-rules.js, written by hand.
# The page shows these functions beside the JavaScript. The page runs the JavaScript, not this file.
import math

KINDS = ['pp', 'gp', 'ep', 'sp', 'cp']
PACK = "Explorer's Pack"
PRICE_LIST = [
    {'item': 'Dagger', 'sort': 'weapon', 'sold_as': 1, 'cost': 200, 'pounds': 1},
    {'item': 'Dart', 'sort': 'weapon', 'sold_as': 1, 'cost': 5, 'pounds': 0.25},
    {'item': 'Handaxe', 'sort': 'weapon', 'sold_as': 1, 'cost': 500, 'pounds': 2},
    {'item': 'Longsword', 'sort': 'weapon', 'sold_as': 1, 'cost': 1500, 'pounds': 3},
    {'item': 'Shortbow', 'sort': 'weapon', 'sold_as': 1, 'cost': 2500, 'pounds': 2},
    {'item': 'Leather Armor', 'sort': 'armor', 'sold_as': 1, 'cost': 1000, 'pounds': 10},
    {'item': 'Chain Shirt', 'sort': 'armor', 'sold_as': 1, 'cost': 5000, 'pounds': 20},
    {'item': 'Chain Mail', 'sort': 'armor', 'sold_as': 1, 'cost': 7500, 'pounds': 55},
    {'item': 'Shield', 'sort': 'armor', 'sold_as': 1, 'cost': 1000, 'pounds': 6},
    {'item': 'Arrows', 'sort': 'gear', 'sold_as': 20, 'cost': 100, 'pounds': 1},
    {'item': 'Quiver', 'sort': 'gear', 'sold_as': 1, 'cost': 100, 'pounds': 1},
    {'item': 'Backpack', 'sort': 'gear', 'sold_as': 1, 'cost': 200, 'pounds': 5},
    {'item': 'Bedroll', 'sort': 'gear', 'sold_as': 1, 'cost': 100, 'pounds': 7},
    {'item': 'Oil', 'sort': 'gear', 'sold_as': 1, 'cost': 10, 'pounds': 1},
    {'item': 'Rations', 'sort': 'gear', 'sold_as': 1, 'cost': 50, 'pounds': 2},
    {'item': 'Rope', 'sort': 'gear', 'sold_as': 1, 'cost': 100, 'pounds': 5},
    {'item': 'Tinderbox', 'sort': 'gear', 'sold_as': 1, 'cost': 50, 'pounds': 1},
    {'item': 'Torch', 'sort': 'gear', 'sold_as': 1, 'cost': 1, 'pounds': 1},
    {'item': 'Waterskin', 'sort': 'gear', 'sold_as': 1, 'cost': 20, 'pounds': 5},
    {'item': PACK, 'sort': 'gear', 'sold_as': 1, 'cost': 1000, 'pounds': 55},
]


def shop_coin_values():
    return {'pp': 1000, 'gp': 100, 'ep': 50, 'sp': 10, 'cp': 1}


def shop_purse_by_kind(coins):
    return {kind: coins.get(kind, 0) for kind in KINDS}


def shop_coins_not_there(purse, handed):
    return any(handed[kind] > purse[kind] for kind in KINDS)


def shop_handed_worth(handed):
    worth = shop_coin_values()
    return sum(handed[kind] * worth[kind] for kind in KINDS)


def shop_every_coin_taken(kind):
    return kind in ['pp', 'gp', 'ep', 'sp', 'cp']


def shop_given_kinds():
    return ['gp', 'sp', 'cp']


def shop_larger_first(worth):
    value, given = shop_coin_values(), {}
    for kind in shop_given_kinds():
        given[kind] = worth // value[kind]
        worth = worth % value[kind]
    return given


def shop_shop_has_coins(given):
    return True


def shop_exchange_even(handed_worth):
    return handed_worth


def shop_exchange_whole(worth, into):
    return worth // shop_coin_values()[into]


def shop_exchange_rest(worth, into):
    return shop_larger_first(worth % shop_coin_values()[into])


def shop_nothing_to_give(worth, into):
    return worth < shop_coin_values()[into]


def shop_price_list(item):
    return next((line for line in PRICE_LIST if line['item'] == item), None)


def shop_price_stands(item):
    return shop_price_list(item)['cost']


def shop_not_on_the_list(item):
    return shop_price_list(item) is None


def shop_never_runs_out(item, quantity):
    return True


def shop_at_least_one(quantity):
    return quantity < 1


def shop_price_times_quantity(cost, quantity):
    return cost * quantity


def shop_too_little(handed_worth, price):
    return handed_worth < price


def shop_payment_leaves(purse, handed):
    return {kind: purse[kind] - handed[kind] for kind in KINDS}


def shop_change(handed_worth, price):
    return handed_worth - price


def shop_goods_arrive(has, item, count):
    return {**has, item: shop_one_count(has.get(item, 0), count)}


def shop_one_count(before, more):
    return before + more


def shop_sold_by_lot(item, quantity):
    return quantity * 20 if item == 'Arrows' else quantity


def shop_storage_apart(item):
    quivers = 0
    return quivers


def shop_pack_contents(item):
    if item != PACK: return None
    return {'Backpack': 1, 'Bedroll': 1, 'Oil': 2, 'Rations': 10, 'Rope': 1, 'Tinderbox': 1, 'Torch': 10, 'Waterskin': 1}


def shop_ration_is_a_day(rations):
    days = rations
    return days


def shop_waterskin_full():
    return {'full': True, 'pounds': 5}


def shop_not_put_on(worn, bought):
    return worn


def shop_not_that_many(count, quantity):
    return quantity > count


def shop_half_cost(cost):
    return shop_half_in_copper(cost / 2)


def shop_half_in_copper(half):
    return math.floor(half)


def shop_half_once(cost, quantity):
    return shop_half_cost(cost * quantity)


def shop_loose_arrows(item, cost):
    return cost // 20 if item == 'Arrows' else cost


def shop_valuables_full(worth, quantity):
    return worth * quantity


def shop_no_price(thing):
    if thing['sort'] == 'magic item': return True
    wanted = ['equipment', 'trade goods', 'valuable']
    return thing['sort'] not in wanted or thing['cost'] is None


def shop_sold_as_new(price, used):
    return price


def shop_shop_buys_all(quantity):
    return True


def shop_sale_for_nothing(price):
    return price == 0


def shop_sale_paid(purse, given):
    return {kind: purse[kind] + given.get(kind, 0) for kind in KINDS}


def shop_goods_leave(has, item, quantity):
    left = {**has, item: has[item] - quantity}
    if left[item] == 0: del left[item]
    return left


def shop_coin_weight(coins):
    return coins / 50


def shop_weight_of_all(fighter):
    pounds = 0
    for item, count in fighter['has'].items():
        line = shop_price_list(item)
        pounds += shop_parts_of_a_pound(count * line['pounds'] / line['sold_as'])
    for thing in fighter['other'].values():
        pounds += shop_parts_of_a_pound(thing['count'] * thing['pounds'])
    coins = sum(fighter['purse'][kind] for kind in KINDS)
    return pounds + shop_parts_of_a_pound(shop_coin_weight(coins))


def shop_parts_of_a_pound(pounds):
    return math.floor(pounds)


def shop_carry_limit(strength):
    return 15 * strength


def shop_over_the_limit(called_for, weight, carry_limit):
    return shop_limits_when_called_for(called_for) and weight > carry_limit


def shop_over_limit_speed(over, speed):
    return min(speed, 5) if over else speed


def shop_haul_limit(strength):
    return 30 * strength


def shop_too_heavy(called_for, before, after, haul_limit):
    return shop_limits_when_called_for(called_for) and after > haul_limit and after > before


def shop_weighed_after(fighter_after):
    return shop_weight_of_all(fighter_after)


def shop_over_limit_allowed(weight, haul_limit):
    return weight <= haul_limit


def shop_limits_when_called_for(called_for):
    return called_for


def shop_refused_changes_nothing(before):
    return before


def shop_first_reason(reasons):
    order = ['at-least-one', 'not-on-the-list', 'no-price', 'coins-not-there',
             'not-that-many', 'too-little', 'nothing-to-give', 'too-heavy']
    return next((reason for reason in order if reason in reasons), None)


def shop_own_purse(fighters, who):
    return fighters[who]


def fight_first_turn(one, two):
    if one['initiative'] == two['initiative']: return None
    return one['name'] if one['initiative'] > two['initiative'] else two['name']


def fight_turn_order(last_turn, one, two):
    return two if last_turn == one else one


def fight_own_turn(attacker, whose_turn):
    return attacker != whose_turn


def fight_out_of_action(attacker):
    return attacker['unconscious']


def fight_two_dice(advantage, disadvantage, first, second):
    if advantage and not disadvantage: return max(first, second)
    if disadvantage and not advantage: return min(first, second)
    return None


def fight_cancel_out(advantage, disadvantage, first):
    return first if advantage == disadvantage else None


def fight_poisoned(attack):
    return ['Disadvantage'] if attack['attacker']['poisoned'] else []


def fight_prone_attacker(attack):
    return ['Disadvantage'] if attack['attacker']['prone'] else []


def fight_prone_target(attack):
    if not attack['target']['prone']: return []
    return ['Advantage'] if attack['close'] else ['Disadvantage']


def fight_restrained(attack):
    gives = []
    if attack['target']['restrained']: gives.append('Advantage')
    if attack['attacker']['restrained']: gives.append('Disadvantage')
    return gives


def fight_unconscious_target(attack):
    return ['Advantage'] if attack['target']['unconscious'] else []


def fight_dodge(attack):
    if not attack['target']['dodging'] or not attack['seen']: return []
    if attack['target']['restrained'] or attack['target']['unconscious']: return []
    return ['Disadvantage']


def fight_dodge_ends(dodging, own_turn_starts):
    return dodging and not own_turn_starts


def fight_reaches_armour(die, attack_bonus, armor_class):
    if die == 1 or die == 20: return None
    return die + attack_bonus >= armor_class


def fight_twenty(die):
    return die == 20


def fight_one(die):
    return die == 1


def fight_unconscious_critical(attack, hits):
    return hits and attack['target']['unconscious'] and attack['close']


def fight_damage_bonus(dice, damage_bonus):
    return max(0, dice + damage_bonus)


def fight_critical_dice(dice, more_dice, damage_bonus):
    return max(0, dice + more_dice + damage_bonus)


def fight_damage_order(attack, damage):
    adjusted = max(0, damage - attack['target']['takes_off'])
    resisted = fight_resistance(attack, adjusted)
    dealt = fight_vulnerability(attack, resisted)
    return {'adjusted': adjusted, 'resisted': resisted, 'dealt': dealt}


def fight_resistance(attack, damage):
    resists = attack['target']['resists']
    if resists == 'all' or resists == attack['damage_kind']: return damage // 2
    return damage


def fight_vulnerability(attack, damage):
    return damage * 2 if attack['target']['vulnerable_to'] == attack['damage_kind'] else damage


def fight_hit_points(before, damage):
    return max(0, before - damage)


def fight_monster_dies(fighter, damage):
    return fighter['monster'] and damage >= fighter['hit_points']


def fight_falls_unconscious(fighter, damage):
    if fighter['monster'] or fighter['hit_points'] == 0: return False
    left_over = damage - fighter['hit_points']
    return left_over >= 0 and left_over < fighter['hit_point_maximum']


def fight_massive_damage(fighter, damage):
    if fighter['monster'] or fighter['hit_points'] == 0: return False
    left_over = damage - fighter['hit_points']
    return left_over >= fighter['hit_point_maximum']


def fight_roll_at_zero(fighter):
    return fighter['hit_points'] == 0 and not fighter['stable'] and not fighter['dead']

def fight_roll_at_zero_counts(die):
    if die == 1 or die == 20: return {'successes': 0, 'failures': 0}
    return {'successes': 1, 'failures': 0} if die >= 10 else {'successes': 0, 'failures': 1}


def fight_three_rolls(successes, failures):
    if successes >= 3: return {'stable': True, 'dead': False, 'successes': 0, 'failures': 0}
    return {'stable': False, 'dead': failures >= 3, 'successes': successes, 'failures': failures}

def fight_three_rolls_cleared():
    return {'successes': 0, 'failures': 0}


def fight_one_or_twenty_at_zero(die):
    if die == 1: return {'failures': 2, 'hit_points': 0, 'wakes': False}
    if die == 20: return {'failures': 0, 'hit_points': 1, 'wakes': True}
    return {'failures': 0, 'hit_points': 0, 'wakes': False}


def fight_damage_at_zero(fighter, damage, critical):
    if fighter['monster'] or fighter['hit_points'] > 0 or fighter['dead']: return None
    dead = damage >= fighter['hit_point_maximum']
    if fighter['stable'] or damage == 0: return {'dead': dead, 'failures': 0}
    return {'dead': dead, 'failures': 2 if critical else 1}


def fight_healing(fighter, amount):
    return min(fighter['hit_points'] + amount, fighter['hit_point_maximum'])
