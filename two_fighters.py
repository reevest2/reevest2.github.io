# The rules of Two Fighters that the demo plays, in Python: a line-for-line twin of rules.js, written by hand.
# The pages show these functions beside the JavaScript. The pages run the JavaScript, not this file.
import math


def rule3_your_turn(fight):
    return 'allowed' if fight.attackers_turn else 'not allowed'


def rule4_incapacitated(fight):
    return 'not allowed' if fight.ash_unconscious else 'allowed'


def rule5_two_dice(fight, helped):
    a, b = fight.first_die, fight.second_die
    if helped == 'Advantage': return max(a, b)
    if helped == 'Disadvantage': return min(a, b)


def rule6_cancel_out(advantage, disadvantage):
    if advantage and disadvantage: return 'neither'
    if advantage: return 'Advantage'
    if disadvantage: return 'Disadvantage'
    return 'neither'


def rule7_poisoned(fight):
    if fight.ash_poisoned: return ['Disadvantage']
    return []


def rule8_prone_attacker(fight):
    if fight.ash_prone: return ['Disadvantage']
    return []


def rule9_prone_target(fight):
    if not fight.brute_prone: return []
    return ['Disadvantage'] if fight.far_away else ['Advantage']


def rule10_restrained(fight):
    gives = []
    if fight.brute_restrained: gives.append('Advantage')
    if fight.ash_restrained: gives.append('Disadvantage')
    return gives


def rule11_unconscious_target(fight):
    if fight.brute_unconscious: return ['Advantage']
    return []


def rule12_dodge(fight):
    if not fight.brute_dodging: return []
    if fight.brute_restrained: return ['the Dodge is lost']
    if fight.brute_unconscious: return ['the Dodge is lost']
    return ['Disadvantage']


def rule13_reaches_armor_class(fight, die):
    return die + fight.attack_bonus >= fight.armor_class


def rule14_twenty_hits(die):
    if die == 20: return 'Critical Hit'


def rule15_one_misses(die):
    if die == 1: return 'miss'


def rule16_unconscious_and_close(fight, hits):
    close = not fight.far_away
    if hits and fight.brute_unconscious and close:
        return 'Critical Hit'


def rule17_damage(fight, dice):
    return max(0, dice + fight.damage_bonus)


def rule18_critical_dice(fight):
    return fight.damage_die + fight.second_damage_die


def rule19_resistance(fight, damage):
    if fight.brute_resistant: return math.floor(damage / 2)
    return damage


def rule20_vulnerability(fight, damage):
    if fight.brute_vulnerable: return damage * 2
    return damage


def rule22_hit_points(fight, damage):
    return max(0, fight.hit_points - damage)


def rule23_monster_dies(hit_points_left):
    return 'dead' if hit_points_left == 0 else 'alive'


# Asks the rules in the same order as play() in rules.js. Used to compare the two on the known cases.
def play(fight):
    if rule3_your_turn(fight) == 'not allowed' or rule4_incapacitated(fight) == 'not allowed':
        return {'stamp': 'Not allowed', 'hp': fight.hit_points}
    given = []
    for rule in (rule7_poisoned, rule8_prone_attacker, rule9_prone_target, rule10_restrained, rule11_unconscious_target, rule12_dodge):
        given += rule(fight)
    helped = rule6_cancel_out('Advantage' in given, 'Disadvantage' in given)
    two = helped != 'neither'
    die = rule5_two_dice(fight, helped) if two else fight.first_die
    if rule14_twenty_hits(die): hit = critical = True
    elif rule15_one_misses(die): hit = critical = False
    else:
        hit = rule13_reaches_armor_class(fight, die)
        critical = rule16_unconscious_and_close(fight, hit) == 'Critical Hit'
    if not hit:
        return {'stamp': 'It misses', 'hp': fight.hit_points, 'die': die, 'two': two}
    dice = rule18_critical_dice(fight) if critical else fight.damage_die
    dealt = rule20_vulnerability(fight, rule19_resistance(fight, rule17_damage(fight, dice)))
    left = rule22_hit_points(fight, dealt)
    return {'stamp': 'Critical Hit' if critical else 'It hits', 'hp': left, 'die': die, 'two': two, 'dealt': dealt, 'after': rule23_monster_dies(left)}
