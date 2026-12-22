"""Writes data/stars.json. Needs the Python used for build_pictures.py.
Feature: (x, y in the outline's box, title, what it did, how we know). Story, all sections together: 200 to 300 words."""
import json, sys, pathlib, re, io
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import build_pictures as bp, cairosvg
R = pathlib.Path(__file__).resolve().parent.parent / 'data'; C = 'https://commons.wikimedia.org/wiki/File:'
X = {}
X['dimetrodon'] = dict(line='The sail-backed hunter that sits on our side of the family tree', f=[
 (.26, .30, 'The sail', 'Probably a signal to rivals and mates. Older ideas about warming and cooling the body do not fit all species well.', 'Long spines on the backbone. Small species with large sails, and large ones with small sails.'),
 (.44, .12, 'Bare spine tips', 'The skin may not have reached the very ends of the spines.', 'Healed breaks, and tips that are out of line with the rest.'),
 (.045, .69, 'Teeth of different sizes', 'Large ones held prey and smaller ones cut it.', 'Teeth in many skulls. Some species had fine saw edges.'),
 (.10, .60, 'One opening behind the eye', 'Room for jaw muscles. Mammals inherited the same pattern, and so did you.', 'The hole is visible on each side of the skull.'),
 (.24, .90, 'Legs held partly out', 'It walked in a posture between that of a lizard and that of a mammal.', 'The shape of the limb bones and joints.')],
 s=[('Not a dinosaur', 'Dimetrodon looks like a dinosaur and is sold in the same toy boxes. It disappeared about 40 million years before the first dinosaurs. It is closer to you than to any of them.'),
  ('How it lived', 'It hunted on the lowlands of what is now Texas and Oklahoma. It fed on fish, amphibians and other land animals, including a freshwater shark called *Xenacanthus*. The shark may have eaten *Dimetrodon* in return. Species ranged from about 60 centimetres to more than 4 metres long.'),
  ('The puzzle of the sail', 'Romer and Price suggested in 1940 that the sail took in warmth in the morning. Later work found that the sail grew faster than the need for warmth would explain. Many researchers now see it as a display, like the antlers of a deer. The question is not closed.')],
 world='The equator was near. The lowlands also held large amphibians such as *Eryops*, and some of the first big plant-eaters on land.', near=['eryops'],
 found='Edward Drinker Cope named *Dimetrodon* in 1878, from bones that collectors had dug out of the Red Beds of Texas. A jaw found on Prince Edward Island in 1845 belongs here too, but nobody knew that until 2015.', links=[('Skeleton in the American Museum of Natural History, New York', C + 'Dimetrodon_limbatus_AMNH_4636.JPG')],
 wrong='Older pictures show skin right up to the spine tips, a tail dragging and legs spread wide. Bones and footprints now suggest a more raised walk.', place='It belongs to the branch that later includes mammals. It is a cousin of our ancestors and not an ancestor.', src=['huttenlocker-2010'])
X['tyrannosaurus'] = dict(line='A bone-crushing bite, small arms and a very good nose', f=[
 (.10, .22, 'Thick teeth', 'They held and crushed instead of slicing.', 'Teeth up to 30 cm long with the root, and bitten bones of prey.'),
 (.158, .115, 'Eyes that face forward', 'Both eyes saw the same scene, which helps to judge distance.', 'The skull is wide at the back and narrow at the snout.'),
 (.275, .57, 'Short, strong arms', 'What they did is unknown. Ideas include holding a mate and rising from the ground.', 'Arm bones with two fingers and marks of large muscles.'),
 (.75, .37, 'Heavy tail', 'It balanced the huge head over the hips.', 'At least forty tail bones, and the way the skeleton fits together.'),
 (.60, .75, 'Strong hind legs', 'They carried up to about 8.8 tonnes.', 'Thigh bones, from which weight can be estimated.')],
 s=[('How it lived', 'Tyrannosaurus was the largest meat-eater of its place and time. It hunted duck-billed dinosaurs and probably ate carcasses too. Healed tooth marks on a *Triceratops* horn show that at least one victim fought and got away.'),
  ('A quick life', 'Rings in the bones work like rings in a tree. They show that the skeleton called Sue reached full size at 19 and died at about 28.'),
  ('Did it have feathers?', 'Small early relatives had simple feathers. The few known patches of tyrannosaur skin show scales. Whether a young *Tyrannosaurus* had some feathers is an open question.')],
 world='It lived in what is now western North America, then an island continent with a warm and humid climate. *Triceratops* lived in the same area.', near=['triceratops'],
 found='Barnum Brown found the first partial skeletons in Wyoming in 1900 and in Montana in 1902. Henry Fairfield Osborn named the species in 1905. Sue Hendrickson found the most complete one in 1990.', links=[],
 wrong='Museums once stood it upright with the tail on the floor. By 1970 it was clear that this pose would have pulled joints apart. The body was level, with the tail in the air. The idea that it only ate dead animals has also been dropped.', place='It was among the last dinosaurs outside the bird line. Birds are its relatives, and they did not come from it.', src=[])
X['spinosaurus'] = dict(line='A giant by the water, and a long argument about swimming', f=[
 (.03, .07, 'Long, narrow snout', 'Good for snapping at slippery fish.', 'Jaws like those of a crocodile, with straight cone-shaped teeth.'),
 (.34, .28, 'The sail', 'Probably a signal to others. Keeping warm or cool is another idea.', 'Back spines at least 1.65 m tall.'),
 (.105, .73, 'Large hand claw', 'Perhaps for hooking prey.', 'Three-fingered hands with a big claw on the first finger.'),
 (.44, .88, 'Short hind legs', 'They made long walks on land less easy.', 'A partial skeleton from Morocco, described in 2014.'),
 (.78, .82, 'Tail like a paddle', 'A model tail pushed eight times harder in water than the tails of land hunters.', 'Tall spines on tail bones found in Morocco, described in 2020.')],
 s=[('How it lived', 'Spinosaurus was one of the largest meat-eating dinosaurs, up to about 14 metres long. It ate fish and also land animals. Chemistry in its teeth suggests a life close to water.'),
  ('Could it swim?', 'One group of researchers sees a hunter that chased prey under water, with dense bones and a paddle tail. Others calculate that it would have been slow and unstable, and picture it wading and striking like a giant heron. Both sides agree about the water. They disagree about how well it swam and dived.')],
 world='It lived among tidal flats and mangrove forests in what is now North Africa. Fish, crocodile relatives, turtles, flying reptiles and plesiosaurs lived there too.', near=[],
 found='Richard Markgraf dug up the first skeleton in Egypt in 1912, and Ernst Stromer described it in 1915. Bombs destroyed those bones in Munich in 1944. For decades only drawings and photographs were left. Then new bones came out of Morocco.', links=[],
 wrong='In 1936 Stromer’s reconstruction filled the gaps with bones of *Tyrannosaurus* and a relative. For a long time pictures showed a tall, long-legged hunter with a sail. Our picture shows one current view and will probably change again.', place='It is a side branch of the meat-eating dinosaurs. It left no living descendants.', src=['sereno-2022', 'henderson-2018'])
X['tiktaalik'] = dict(line='A fish with a neck, and with a wrist inside its fin', f=[
 (.19, .30, 'A neck', 'The head could turn without the body.', 'The shoulder bones are not joined to the skull, as they are in most fish.'),
 (.108, .12, 'Eyes on top', 'Useful for looking up from shallow water.', 'The position of the eye sockets on a flat skull.'),
 (.28, .82, 'Fin with arm bones', 'It could prop the body up on the bottom.', 'One upper bone, two lower bones, and joints that bend like a wrist.'),
 (.45, .45, 'Scales', 'A fish’s cover for the body.', 'Diamond-shaped bony scales in the rock.'),
 (.655, .75, 'Strong hip fin', 'It could help to push, almost as much as the front fin.', 'A large hip bone, described in 2014.')],
 s=[('Fish and more', 'Tiktaalik had gills, scales and fins with thin rays. It also had a flat head, a neck, strong ribs and probably lungs. Such a mix is what we expect near a branching point.'),
  ('How it lived', 'It was a hunter up to about 2.75 metres long, in shallow streams. It could prop itself up on its fins. Nobody knows how often it left the water, if ever.'),
  ('Older footprints', 'Footprints from Zachełmie in Poland are about 18 million years older than the oldest skeletons with limbs. If animals with toes made them, limbs appeared before *Tiktaalik* lived. Then it kept an older body plan next to its limbed cousins. Some researchers think that fish made the prints.')],
 world='The rocks are in the Canadian Arctic now. In the Devonian that land lay near the equator and was warm.', near=['acanthostega', 'ichthyostega'],
 found='Ted Daeschler, Neil Shubin and Farish Jenkins looked for river rocks of the right age on Ellesmere Island. In 2004 they found a snout sticking out of a cliff. The name is Inuktitut for a large freshwater fish and was suggested by Inuit elders.', links=[('The 2006 paper in Nature', 'https://doi.org/10.1038/nature04639')],
 wrong='It is often drawn walking up a beach. The bones show support in shallow water, not long walks. The end of the tail has never been found, so every picture of it, ours included, is a guess.', place='It is the second step of “Fins to limbs”.', src=['daeschler-2006', 'shubin-2006', 'shubin-2014', 'niedzwiedzki-2010'])
X['indohyus'] = dict(line='A small deer-like animal with the ear of a whale', f=[
 (.135, .10, 'Whale-like ear bone', 'It may have helped with hearing. Its use in this animal is not certain.', 'A thick wall on the ear bone that is otherwise known only in whales.'),
 (.03, .37, 'Teeth', 'They cut and ground plants, and perhaps small water animals.', 'The front teeth stand in a line, as in early whales.'),
 (.285, .75, 'Heavy leg bones', 'Extra weight kept it down on the river bed.', 'Thick bone walls, as in a hippopotamus.'),
 (.55, .15, 'Life in water', 'It spent much time wading.', 'The kinds of oxygen in its teeth match those of animals that live in water.')],
 s=[('An unlikely relative', 'Indohyus was about the size of a fox, with slender legs. You would not think of a whale. But its ear bone and its teeth share details with whales, and those details are hard to explain in any other way.'),
  ('How it lived', 'It probably walked on the beds of rivers. A living African animal, the water chevrotain, gives an idea of how. When a bird of prey comes, it jumps into the water and hides below the surface for up to four minutes. *Indohyus* may have done the same.'),
  ('Why it matters', 'Whales belong to the even-toed hoofed animals. Genes show that hippos are their closest living relatives. *Indohyus* shows what a member of the wider family looked like when whales had just begun.')],
 world='It lived in what is now Kashmir. The first whales, such as *Pakicetus*, lived in the same part of the world at about the same time.', near=['pakicetus'],
 found='The geologist A. Ranga Rao collected the rocks in 1970 and named the animal in 1971, from teeth and jaws. Decades later his widow gave the rocks to Hans Thewissen. A skull broke by accident, and there was the ear bone. The study appeared in 2007.', links=[('The 2007 paper in Nature', 'https://doi.org/10.1038/nature06343')],
 wrong='It is sometimes called the ancestor of whales. It lived too late for that, next to the first whales. It is a cousin.', place='It opens “Land to whales”, as the closest known relative outside the whales.', src=['thewissen-2007'])
X['basilosaurus'] = dict(line='A whale like an eel, with tiny legs', f=[
 (.03, .40, 'Two kinds of teeth', 'Pointed ones gripped. Broad ones at the back cut and chewed.', 'Skulls with teeth in place, and bite marks on young *Dorudon*.'),
 (.23, .85, 'Flippers', 'They probably steered.', 'Arm bones found with the skeletons.'),
 (.61, .63, 'Tiny hind legs', 'Too small to walk or swim with. They may have helped during mating.', 'Legs of about 35 cm with foot bones and three toes, found in Egypt.'),
 (.45, .25, 'A very long back', 'It gave the body the shape of an eel.', 'Stretched back bones, much longer than those of its relatives.')],
 s=[('How it lived', 'Basilosaurus never came ashore. It was up to about 20 metres long and hunted in warm, shallow seas. The stomach of one skeleton held fish. Skulls of the smaller whale *Dorudon* carry its bite marks.'),
  ('Legs on a whale', 'In 1990 a team reported leg and foot bones from skeletons in Egypt. The legs were about 35 centimetres long, on a whale of 16 metres. They could not carry any weight. They are what is left of walking ancestors.'),
  ('No echoes', 'Its brain was small for a modern whale. The skull shows no sign that it used echoes to find prey, as dolphins do.')],
 world='The sea covered what is now the desert of Wadi Al-Hitan, the Valley of Whales in Egypt. Sea grass grew there, and sharks and other whales swam above it.', near=[],
 found='Bones from Louisiana and Alabama reached the anatomist Richard Harlan in the 1830s. He took them for a sea reptile and chose a name that means king lizard. Richard Owen looked at the teeth, saw two roots and knew that it was a mammal. The first name stayed.', links=[('The 1990 paper on the legs', 'https://doi.org/10.1126/science.249.4965.154')],
 wrong='The name itself is the mistake. It has also been linked with tales of sea serpents.', place='It comes late in “Land to whales”, fully at sea with legs that no longer walk.', src=['gingerich-1990', 'voss-2019'])
X['archaeopteryx'] = dict(line='Feathers of a bird, with teeth, claws and a long bony tail', f=[
 (.20, .20, 'Flight feathers', 'They gave the wing lift. How well it flew is debated.', 'Prints in fine limestone. One side of each feather is narrower, as in flying birds.'),
 (.32, .045, 'Three clawed fingers', 'Perhaps for holding on or grabbing.', 'Separate finger bones with claws on each wing.'),
 (.388, .44, 'Teeth', 'Probably for gripping food.', 'Small teeth in the jaws, which living birds do not have.'),
 (.545, .85, 'Long bony tail', 'It carried feathers on both sides. Its role in flight is debated.', 'A row of tail bones, where living birds have a short stump.'),
 (.60, .30, 'Wishbone', 'Flight muscles could attach to it.', 'It is preserved in the skeletons. A bony breastbone is missing.')],
 s=[('How it lived', 'Archaeopteryx was about as big as a magpie. It could glide or fly short distances, but the missing breastbone suggests that it was not a strong flier.'),
  ('A good moment', 'The first skeleton came to light in 1861, two years after Darwin’s *On the Origin of Species*. Here was an animal with features of two groups that seemed far apart. It soon became the most famous fossil in the debate.'),
  ('Dinosaur or bird?', 'Take away the feathers and the skeleton looks like that of a small meat-eating dinosaur. In fact, one skeleton was first labelled as one. Birds are living dinosaurs, so there is no sharp line to find.')],
 world='Europe was a group of islands in a warm, shallow sea. Animals that sank into its still lagoons were covered by fine mud, which kept even feathers.', near=['pteranodon'][:0],
 found='A single feather turned up in 1860 or 1861 near Solnhofen in Germany, then the skeleton now in London. The Berlin specimen, with its wings spread, was found by the farmer Jakob Niemeyer in 1874 or 1875.', links=[('The Berlin specimen', C + 'Archaeopteryx_lithographica_(Berlin_specimen).jpg')],
 wrong='It is often called the first bird and the ancestor of all birds. It was a relative of that ancestor. The colours in pictures are mostly guesses.', place='It sits next to the birds on the tree, inside the dinosaurs.', src=['wp-birds', 'kaye-2020'])
X['anomalocaris'] = dict(line='The strange shrimp that was only an arm', f=[
 (.10, .83, 'Grasping arms', 'They caught prey and brought it to the mouth.', 'Spiny arms with 14 parts. They are the most common fossils of the animal.'),
 (.345, .645, 'Large eyes on stalks', 'Sharp sight for a hunter.', 'Eyes 2 to 3 cm wide from Australia. One had more than 24,000 lenses.'),
 (.36, .72, 'Round mouth', 'It sucked in or crushed soft food.', 'A disc of plates below the head, without the wear that hard shells would cause.'),
 (.72, .58, 'Swimming flaps', 'They moved in waves, like one long fin on each side.', 'Overlapping flaps along complete bodies.'),
 (.75, .12, 'Tail fan', 'Probably for steering.', 'Pairs of blades at the end of complete bodies.')],
 s=[('How it lived', 'Anomalocaris swam through Cambrian seas and was one of the largest animals of its time. Without its arms and tail it was about 35 centimetres long.'),
  ('What did it eat?', 'For years it was the terror of the trilobites. But the mouth shows no wear, and models suggest that the arms would have been damaged by hard shells. It more likely chased soft animals in open water.'),
  ('A relative of insects', 'It had a pair of arms made of segments, and eyes made of many lenses, like those of a fly. It belongs to an early side branch near the arthropods, the group of insects, spiders and crabs.')],
 world='The Burgess Shale in Canada preserves a whole community that mud buried quickly. *Opabinia*, *Hallucigenia* and *Wiwaxia* lived there too.', near=['opabinia', 'hallucigenia', 'wiwaxia'],
 found='Joseph Whiteaves described the arms in 1892 and thought that they were the bodies of shrimps. Charles Walcott took a mouth for a jellyfish. Harry Whittington and Derek Briggs later put the pieces together, when Whittington uncovered an arm and a mouth on the same animal.', links=[('The 2011 paper on the eyes', 'https://doi.org/10.1038/nature10689')],
 wrong='Almost everything, at first. One animal had been described as a shrimp, a jellyfish and a sponge. The name still means “unlike other shrimps”.', place='It is a cousin of all living arthropods and left no descendants.', src=['paterson-2011', 'bicknell-2023'])
X['dickinsonia'] = dict(line='A flat, soft, ribbed creature that was an animal after all', f=[
 (.5, .62, 'Middle line', 'It divides the body into left and right.', 'A line in hundreds of prints in sandstone.'),
 (.22, .48, 'Ribbed units', 'They were added one by one as the animal grew.', 'Small prints have few units, large prints have many.'),
 (.5, .16, 'Two different ends', 'The units are widest towards one end.', 'The units lean towards the two ends, like ribs in a fan.'),
 (.82, .80, 'A flat underside', 'It probably fed on the microbial mat below it.', 'Rows of shallow prints, as if it had rested, fed and moved on.')],
 s=[('How it lived', 'Dickinsonia lay on the sea floor like a bath mat. It could be a few millimetres long or more than a metre, and only millimetres thick. Mats of microbes covered the bottom of shallow seas, and it seems to have fed on them.'),
  ('What was it?', 'Over the years it has been called a jellyfish, a lichen and a giant single cell. In 2018 a team studied specimens from Russia that still held traces of organic material. The traces were mostly cholesterol, a fat that animals make. Not everyone accepts the link, but most now see an early animal.'),
  ('No mouth, no legs', 'Nobody has found a mouth, a gut or eyes. It may have absorbed food through its underside.')],
 world='This was the time before shells and hunters. *Charnia*, which looked like a fern, and *Kimberella*, which scraped the mats, lived in the same age.', near=['kimberella', 'charnia'],
 found='It was found in South Australia in 1946. Reg Sprigg described it the next year and named it after Ben Dickinson, the head of his department. Large beds with hundreds of prints can be visited at Nilpena.', links=[('The 2018 paper in Science', 'https://doi.org/10.1126/science.aat7228')],
 wrong='Sprigg thought it was a jellyfish from the Cambrian. It is older, and not a jellyfish.', place='It sits near the base of the animals. Its exact place is uncertain.', src=['bobrovskiy-2018'])
X['meganeura'] = dict(line='A hunter in the air with a wingspan of about 70 centimetres', f=[
 (.85, .20, 'Huge wings', 'They carried it over water and through open forest.', 'Wings up to 32 cm long, with their net of veins, in coal rock.'),
 (.325, .555, 'Large eyes', 'For spotting insects in flight.', 'Eyes of close relatives. Those of *Meganeura* itself are poorly known.'),
 (.33, .85, 'Spiny legs', 'They closed around prey like a basket.', 'Spines on the last parts of the legs.'),
 (.78, .66, 'Long body', 'Up to about 60 to 75 cm by estimate.', 'Partial bodies, compared with relatives.')],
 s=[('How it lived', 'Meganeura looked like a dragonfly, with wings that spanned about 70 centimetres. It belonged to an extinct group next to dragonflies. It hunted other insects and could not turn as sharply as a dragonfly can.'),
  ('Why so big?', 'Insects take in air through tiny tubes, and that works poorly in a large body. One idea is that extra oxygen in the air made giants possible. But similar giants still flew in the Permian, when oxygen had fallen. Another idea is that no birds, bats or flying reptiles existed yet, so nothing hunted insects in the air. The debate is open, and more than one cause may have played a part.')],
 world='It comes from the time of the coal forests. *Lepidodendron*, a giant relative of club mosses, and *Arthropleura*, a huge millipede, lived in the same period.', near=['lepidodendron', 'arthropleura'],
 found='Wings came out of the coal rocks of Commentry in France in 1880, among many other insects. All later finds are poorly preserved. Charles Brongniart described them in 1884 and gave them their own name in 1885. It means “large veins”.', links=[('The type specimen, Paris', C + 'Meganeura_monyi_MNHN_R51142_1.jpg')],
 wrong='It is often called a giant dragonfly. It was a cousin of dragonflies, from a group that has died out.', place='It is a side branch next to dragonflies, among the early winged insects.', src=[])
X['trilobite'] = dict(line='Elrathia, one of the most collected fossils on Earth', f=[
 (.5, .60, 'Three lobes', 'A raised middle and two sides. They give trilobites their name.', 'Every complete shell shows them.'),
 (.29, .225, 'Eyes', 'It could see its surroundings.', 'Raised eye ridges on the head shield. Trilobite lenses were made of calcite.'),
 (.18, .50, 'Moving segments', 'About 13 joints let the body bend, and many trilobites could roll up.', 'Counted on thousands of shells. Rolled-up trilobites are common.'),
 (.5, .92, 'Tail shield', 'Segments joined into one plate.', 'Four rings and an end piece, on fossils from Utah.'),
 (.5, .06, 'Hard head shield', 'It covered the head. Legs and gills were below it.', 'The shell was calcite, and so it lasts. Soft parts are known only from other trilobites.')],
 s=[('How it lived', 'Elrathia kingii lived on a muddy sea floor in what is now Utah. It was a few centimetres long. In some layers it is almost the only animal, in very large numbers.'),
  ('A shell that lasts', 'Like crabs, trilobites shed their shell in order to grow. One animal could therefore leave several fossils. Many finds are empty shells that split between head and body.'),
  ('A very long run', 'Trilobites appeared early in the Cambrian and lasted until the end of the Permian, about 270 million years. They lived on the sea floor, in open water and in the dark, where some lost their eyes. The Late Devonian crises left only one main group. The end-Permian extinction ended that too.')],
 world='*Elrathia* also occurs in the Burgess Shale of Canada, next to soft-bodied animals such as *Wiwaxia* and *Anomalocaris*.', near=['anomalocaris'],
 found='The species comes from the Wheeler Shale in the House Range of Utah. Commercial quarries still dig there. One collector estimated 1.5 million specimens in a career of 20 years.', links=[('A specimen from the Wheeler Shale', C + 'ElrathiakingiUtahWheelerCambrian.jpg')],
 wrong='People long read the bite-like scars on trilobites as the work of *Anomalocaris*. Its mouth and arms now look too weak for hard shells, so another animal is more likely.', place='Trilobites are extinct arthropods, related to horseshoe crabs, spiders, crabs and insects. Their exact place is debated.', src=['wp-trilobita', 'bicknell-2023'])
X['woolly-mammoth'] = dict(line='Drawn by people who saw it alive', f=[
 (.03, .35, 'Curved tusks', 'For fighting, and perhaps for clearing snow from the grass.', 'Many preserved tusks. How they were used is inferred.'),
 (.65, .42, 'Two layers of hair', 'Long outer hair over a dense inner coat.', 'Frozen bodies. Hairs on the flanks were up to 90 cm long.'),
 (.43, .30, 'Small ears', 'Less heat was lost and frostbite was less likely.', 'Ears of about 38 cm on frozen bodies, far smaller than an elephant’s.'),
 (.80, .30, 'A layer of fat', 'Up to 10 cm thick, against the cold.', 'It is preserved below the skin of frozen bodies.'),
 (.17, .10, 'Trunk with a wide part', 'It may have been used to melt snow for drinking.', 'The frozen trunk of a young mammoth called Yuka.')],
 s=[('How it lived', 'Woolly mammoths were about the size of African elephants. They ate grass and herbs on a cold grassland that stretched across northern Europe, Asia and North America. They probably lived in family groups, as elephants do.'),
  ('A body we can touch', 'Most fossils are bones. Mammoths also come out of frozen ground with skin, hair and stomach contents. Their blood was adapted to the cold too. A change in the red pigment let it pass on oxygen at low temperatures.'),
  ('The last ones', 'Most died out by about 10,000 years ago, when the climate warmed and people hunted. Which mattered more is debated. A small group lived on Wrangel Island until about 4,000 years ago. The pyramids at Giza were already standing.')],
 world='Ice covered the north of Europe and America. Neanderthals and later our own species lived beside mammoths and hunted them.', near=['neanderthal', 'human'],
 found='In 1796 Georges Cuvier showed that mammoth bones belonged to an elephant that no longer exists. In 1806 Michael Adams collected a frozen one in Siberia, and it became one of the first skeletons of an extinct animal to be put together.', links=[],
 wrong='People explained the bones as legendary creatures, or as elephants washed north by the biblical flood. The mammoth is also not the ancestor of living elephants. It is a close cousin of the Asian elephant.', place='Its closest living relative is the Asian elephant.', src=[])

src = {s['id'] for s in json.load(open(R / 'sources.json'))}; N = {n['id'] for n in json.load(open(R / 'tree.json'))['nodes']}; pic = json.load(open(R / 'pictures.json'))['items']; bad = []
W = lambda t: len(t.replace('*', '').split())
for i, d in X.items():
    a = bp.shapes(i, 620)[0]; w, h = pic[i]['w'], pic[i]['h']; bh, bw = a.shape; d['f'] = [dict(x=round((((w - bw) / 2) + f[0] * bw) / w, 4), y=round((((h - bh) / 2) + f[1] * bh) / h, 4), title=f[2], did=f[3], how=f[4]) for f in d['f']]
    n = sum(W(t) for _, t in d['s']) + W(d['world']) + W(d['wrong']) + W(d['place']) + W(d['found']); print(i, n, len(d['f']), 'picture', (w, h), 'outline', (bw, bh))
    if not 200 <= n <= 300: bad.append((i, 'words', n))
    bad += [(i, s) for s in d['src'] if s not in src] + [(i, q) for q in d['near'] if q not in N]
print('PROBLEMS', bad); json.dump(dict(note='Points are fractions of the picture. Texts rest on src.', items=X), open(R / 'stars.json', 'w'), ensure_ascii=False, indent=1)
