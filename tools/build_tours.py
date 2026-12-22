"""Writes data/tours.json. A stop has at most 50 words and rests on the sources of the event or species it names."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent / 'data'
def s(t, title, text, ev=None, id=None, focus='life', view='tree', src=()): return dict(t=t, title=title, text=text, event=ev, id=id, focus=focus, view=view, src=list(src))
T = [
 dict(id='five-minutes', title='Four billion years in five minutes', stops=[
  s(3480, 'Life, but no one to see it', 'Layered mounds built by microbes stand in shallow water. They are the oldest life that is known directly. For most of the time since then, all life was microscopic.', 'first-traces', focus='life'),
  s(2300, 'The air changes', 'Cyanobacteria have been releasing oxygen. Now it stays in the air for the first time. For many microbes it is a poison. For your distant family it will become a need.', 'great-oxidation', focus='bacteria'),
  s(1600, 'Cells inside cells', 'Somewhere in this span an archaeal cell took in a bacterium, and both stayed. All animals, plants and fungi descend from that union. Look for the dotted link on the tree.', 'mitochondria', focus='life'),
  s(700, 'A planet of ice', 'Glaciers reach the sea in the tropics. Life comes through, though the fossils do not tell us how. On the globe, the dashed outlines mean that these positions are less certain.', 'sturtian', view='globe'),
  s(565, 'Bodies you could touch', 'After billions of years of mostly microscopic life, large soft bodies lie on the sea floor. *Dickinsonia* is one of the oldest animals confirmed by chemistry.', 'ediacaran-life', 'dickinsonia', 'metazoa'),
  s(510, 'Eyes, legs and hunters', 'Most main groups of animals now show up as fossils. *Anomalocaris* swims after prey with grasping front limbs and large compound eyes.', 'cambrian', 'anomalocaris', 'ecdysozoa', src=['paterson-2011']),
  s(372, 'Limbs in the water', 'Some fish have strong fins with bones like those in your arm. In the next few million years, relatives of theirs carry limbs with toes.', 'four-limbs', 'tiktaalik', 'tetrapodomorpha', src=['shubin-2006']),
  s(305, 'Forests of giant club mosses', 'Swamp forests cover the land near the equator. *Meganeura* flies there on wings that span about 70 centimetres. Far to the south lies ice.', 'late-paleozoic-ice', 'meganeura', 'arthropoda', src=['wp-crc'], ),
  s(251.9, 'The worst day in the story', 'Eruptions in Siberia heat the world and the sea runs short of oxygen. Most species disappear. Everything alive today descends from the few that came through.', 'end-permian', view='tree'),
  s(66, 'An asteroid arrives', 'All dinosaurs except birds die out. Among the survivors are small mammals, crocodiles, turtles and a few lines of birds.', 'end-cretaceous', 'tyrannosaurus', 'dinosauria', src=['wp-kpg', 'wp-birds']),
  s(0.3, 'Us', 'The oldest fossils often placed in our species are about 315,000 years old. Now press “Stretched scale” to see how short that is.', 'our-species', 'human', 'homininae')]),
 dict(id='great-dyings', title='The five great dyings', stops=[
  s(460, 'Before the first', 'Life is still almost all in the sea. The number of kinds of sea animals has been climbing for millions of years.', 'ordovician-diversification', focus='bilateria'),
  s(443.1, 'One: ice', 'Ice spreads over the south, the seas fall, then warmth returns. An estimated 86% of species are lost. Families of brachiopods, trilobites and graptolites end.', 'end-ordovician', 'graptolite', 'deuterostomia'),
  s(372.15, 'Two: a long crisis', 'Reef builders almost vanish. A second blow follows 13 million years later. Scientists disagree about the total loss: 75% is often quoted, and a newer study says much less.', 'late-devonian', 'dunkleosteus', 'jawed-total'),
  s(260, 'The world before the worst', 'All land is joined in Pangaea. *Lystrosaurus*, from the mammal side of the family tree, appears before the end of this period.', 'pangaea', 'lystrosaurus', 'synapsida', 'globe'),
  s(251.902, 'Three: the worst', 'Between 81% and 96% of species disappear, depending on the study. The likely cause is about two million years of eruptions in Siberia.', 'end-permian', 'lystrosaurus', 'synapsida'),
  s(201.4, 'Four: Pangaea cracks', 'Lava spreads over about 11 million square kilometres where the Atlantic will open. About 80% of species are lost. Dinosaurs are among the survivors.', 'end-triassic', focus='archosauria', view='globe'),
  s(66, 'Five: the asteroid', 'A rock about ten kilometres wide strikes what is now Mexico. About 76% of species are lost. Darkness and cold follow.', 'end-cretaceous', 'triceratops', 'dinosauria', src=['wp-kpg']),
  s(56, 'After the dying', 'The world is hot and mammals spread. In the period that starts now, *Indohyus*, a relative of whales, wades in rivers in what is now India.', 'petm', 'indohyus', 'laurasiatheria', src=['thewissen-2007']),
  s(0, 'Now', 'Species disappear an estimated 100 to 1,000 times faster than the usual rate. It is not yet one of the great dyings. What happens next is not decided.', None, 'dodo', 'neognathae', src=['wp-holocene'])]),
 dict(id='flowers', title='How flowers changed the world', stops=[
  s(470, 'Green lands', 'Genes suggest that the shared ancestor of all living land plants had lived by now. Liverworts are one branch of that family today. They have no flowers.', 'land-plants', focus='embryophyta', src=['morris-2018']),
  s(420, 'Forked stems', '*Cooksonia* is among the first plants with upright stems. At the tips sit capsules of spores. There are no leaves.', None, 'cooksonia', 'vascular-total', src=['wp-cooksonia']),
  s(310, 'Forests without flowers', 'Coal forests are full of club mosses, horsetails and ferns. Nothing in them blooms.', 'late-paleozoic-ice', 'lepidodendron', 'vascular-total', src=['wp-crc']),
  s(200, 'A family without fossils', 'Genes say that the shared ancestor of living flowering plants had lived by now. No accepted flower fossil is that old. The puzzle is unsolved.', 'flowers', focus='spermatophyta'),
  s(125, 'A plant in a lake', '*Archaefructus* grew in water in what is now China. It is one of the oldest known flowering plants. Its flowers had no petals.', None, 'archaefructus', 'magnoliopsida', src=['wp-angiosperm']),
  s(100, 'The great spread', 'Flowering plants split into many kinds during the Cretaceous and become the main plants on land.', 'flowers-spread', focus='magnoliopsida'),
  s(66, 'New forests', 'By the end of the Cretaceous, broad-leaved trees have replaced conifers as the main large trees.', 'flowers-spread', 'oak', 'eudicotyledons'),
  s(10, 'Partners', 'Many flowers need an animal to carry their pollen. Without pollinators, a third of wild plant species would make no seeds at all, one study estimates.', None, 'honeybee', 'insecta', src=['wp-pollinator']),
  s(0, 'What you eat', 'Wheat, sunflowers and most crops are flowering plants. With about 300,000 known species, they are by far the most varied plants on land.', None, 'wheat', 'mesangiospermae', src=['wp-angiosperm'])]),
 dict(id='place', title='A small place through deep time', place=True, stops=[
  s(300, 'Inside a growing continent', 'The continents are joining into Pangaea. Ice lies in the far south.', 'pangaea', view='globe'),
  s(252, 'Before the great dying', 'One continent, one ocean. Siberia is about to erupt.', 'end-permian', view='globe'),
  s(200, 'The crack', 'Pangaea is about to break up. Lava has poured out where the Atlantic will be.', 'end-triassic', view='globe'),
  s(150, 'Feathers and long necks', '*Archaeopteryx* lives now, and so does *Diplodocus*. The young Atlantic is still narrow.', None, view='globe', src=['wp-pangaea']),
  s(100, 'A hot world', 'This is one of the warmest stretches on the temperature chart. Flowers are spreading.', 'flowers-spread', view='globe', src=['judd-2024']),
  s(66, 'The impact', 'The asteroid strikes Mexico. The effects reach every place on Earth.', 'end-cretaceous', view='globe'),
  s(50, 'Hot again', 'In the early Eocene, the average temperature is about 18 °C above that of the time before industry.', None, view='globe', src=['judd-2024']),
  s(5, 'Nearly here', 'The map looks almost like today’s. The shape of the coasts depended on the level of the sea.', None, view='globe', src=['merdith-2021']),
  s(0.02, 'The last cold phase', 'Ice sheets have grown and shrunk many times. Mammoths live in the north.', 'quaternary-ice', view='globe'),
  s(0, 'You are here', 'The same piece of crust, after a journey over the globe. It is still moving.', None, view='globe', src=['merdith-2021'])])]
N = {n['id']: n for n in json.load(open(R / 'tree.json'))['nodes']}; E = {e['id'] for e in json.load(open(R / 'events.json'))['events']}
for t in T:
    for q in t['stops']:
        n = len(q['text'].split()); assert n <= 50, (t['id'], q['title'], n); assert q['focus'] in N and (not q['id'] or N[q['id']].get('tip')), q; assert not q['event'] or q['event'] in E, q
        i = q['id']
        while i and i != q['focus']: i = N[i]['parent']
        assert not q['id'] or i, ('species not inside focus', q['title']); assert q['event'] or q['src'], ('no source', q['title'])
json.dump(dict(note='At most 50 words a stop. Sources: those of the event, plus src.', tours=T), open(R / 'tours.json', 'w'), ensure_ascii=False, indent=1); print([(t['id'], len(t['stops'])) for t in T])
