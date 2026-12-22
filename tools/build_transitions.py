"""Writes data/transitions.json. At most 60 words a step. Order: by relatedness, never as a chain of ancestors."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent / 'data'
T = [
 dict(id='limbs', title='Fins to limbs', parts=['Front limb', 'Neck'], legend=[['up', 'Upper arm (thigh in a hind leg)'], ['lo', 'Two forearm bones (or shin bones)'], ['wr', 'Wrist or ankle'], ['di', 'Fingers or toes'], ['ray', 'Fin rays']],
  steps=[
   dict(id='eusthenopteron', text='A fish of open water. Its fin already holds one bone, then two, as your arm does. Rays form the edge of the fin. The head is joined to the shoulder, so there is no neck.', limb='eus', neck='joined', src=['wp-tetrapods', 'shubin-2006']),
   dict(id='tiktaalik', text='Still a fish, with scales, gills and fin rays. Inside the fin are joints that bend like a wrist. The head is free from the shoulder. Even so, its fin has no fingers.', limb='tik', neck='free', src=['shubin-2006', 'daeschler-2006', 'shubin-2014']),
   dict(id='ichthyostega', text='Now there are limbs with toes. The hind leg has seven. No hand has been found, so the hind leg is shown here. It may have dragged itself over land like a seal.', limb='ich', hind=True, neck='free', src=['wp-polydactyly']),
   dict(id='acanthostega', text='Eight fingers on each hand. Yet it had gills, and its elbow could not bend to carry the body. So fingers appeared in animals that lived in water. They were useful there first.', limb='aca', neck='free', src=['wp-polydactyly']),
   dict(id='axolotl', text='A living amphibian. Salamanders have four fingers and usually five toes. Count your own: five. The groups with more died out. Upper arm, forearm, wrist and fingers are the same parts as before.', limb='axo', neck='free', src=['wp-salamander', 'wp-tetrapods'])],
  side='Footprints from Zachełmie in Poland are about 10 million years older than the oldest known fish of *Tiktaalik*’s kind. If limbed animals made them, all the species here are late members of their branches. So the order follows how closely they are related, not their age.', sideSrc=['niedzwiedzki-2010'], figure=['Bone patterns simplified after Shubin, Daeschler and Jenkins 2006, and the finger counts in the sources', 'https://doi.org/10.1038/nature04637']),
 dict(id='whales', title='Land to whales', parts=['Hind leg', 'Nostrils'], legend=[['up', 'Thigh'], ['lo', 'Shin'], ['wr', 'Ankle'], ['di', 'Toes'], ['nose', 'Nostril']],
  steps=[
   dict(id='indohyus', text='A wading animal as big as a fox. It is not a whale, but its ear bone is like a whale’s. It is about the same age as the first whales, so it is their cousin.', leg='ind', nose=.04, noseNote='at the tip, as in most land mammals', src=['thewissen-2007']),
   dict(id='pakicetus', text='The size of a wolf, with long legs. Its ankle bone has the shape of a double pulley, as in deer and cattle. Its ear marks it as a whale. The nostrils are at the tip.', leg='pak', nose=.04, noseNote='near the tip of the snout', src=['wp-cetaceans', 'thewissen-2001']),
   dict(id='ambulocetus', text='The walking whale. It had strong hind legs and large feet, and swam where a river met the sea. On land it was clumsy, if it came ashore at all.', leg='amb', nose=None, noseNote='not shown: we found no source for this species', src=['thewissen-1994', 'wp-cetaceans']),
   dict(id='basilosaurus', text='A whale of the open sea. The hind legs are about 35 centimetres long on a body of 16 metres. They still have toes. The nostrils have moved up the snout.', leg='bas', nose=.38, noseNote='higher up the snout, not yet a blowhole on top', src=['gingerich-1990', 'wp-cetaceans']),
   dict(id='blue-whale', text='The largest animal alive. No hind legs show on the outside, but small hip bones remain in living whales. It breathes through two blowholes on top of the head.', leg='blu', nose=.72, noseNote='two blowholes on top of the head', src=['wp-cetaceans'])],
  side='The closest living relative of whales is the hippopotamus. Hippos did not turn into whales. The two lines split about 55 million years ago.', sideId='hippo', sideSrc=['wp-cetaceans'], figure=['Leg parts and nostril positions simplified after Gingerich, Smith and Simons 1990, Thewissen and others 1994 and 2007, and the article Evolution of cetaceans', 'https://doi.org/10.1126/science.249.4965.154'])]
have = {s['id'] for s in json.load(open(R / 'sources.json'))}
for t in T:
    for s in t['steps']: n = len(s['text'].split()); assert n <= 60, (s['id'], n); assert not [q for q in s['src'] + t['sideSrc'] if q not in have], s
json.dump(dict(note='At most 60 words a step.', line='These are cousins of the real ancestors. They show what the change looked like.', items=T), open(R / 'transitions.json', 'w'), ensure_ascii=False, indent=1); print('ok')
