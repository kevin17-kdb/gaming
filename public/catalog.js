// Each group of eight shares a board and has eight different rules.
globalThis.arcadeGroups=['Switchcraft','Mechanisms','Expedition','Piloting','Detective','Memory','Alchemy','Trading','Gardens','Networks','Words','Arena']
globalThis.arcadeTitles=`
Ghost Line|Silence the haunted railway. Each signal flips itself and its horizontal neighbours.
Deep Pressure|Drain a flooded research dome. A valve reverses its entire column and the row beneath it.
Starfall Array|Darken the observatory. Each star eclipses both diagonals through it.
Infinite Stacks|Seal the forbidden shelves. A book flips the rectangle from the top left to its own position.
Carousel Curse|Break the carnival spell. Each horse switches only the eight seats around it.
Glass Choir|Quiet the cathedral. Each pane flips its row and column, including itself once.
Ash Revival|Cool a phoenix nest. Each spark flips its own cell and all cells two steps away by walking.
Night Knights|Lift the castle siege. Each knight flips itself and all squares a chess knight can reach.
Dragon Gears|Sort the engine. Touch a gear to spin its row one step right.
Mutiny Tide|Sort the manifests. Select a crate to roll its column downward.
Bastion Shift|Restore the ramparts. A tile spins the square of four starting there clockwise, wrapping at edges.
Shield Maiden|Line up the shields. Touch a shield to reverse the entire list up to and including it.
Timekeeper|Rewind the clock. Swap any dial with the first one.
Dust Freight|Sort the wagons. Move the selected wagon to the back of the train.
Prism Rift|Realign the crystal. Touch a shard to reverse both its row and its column.
Temple Slide|Reassemble the mural. Slide a neighbour into the empty space. The gap belongs at the end.
Solar Slalom|Race between orbital buoys by alternating horizontal and vertical steps.
Midnight Circuit|Take your bike through the neon blocks. Move like a chess knight.
Whale Song|Guide a sky whale between clouds. Swim diagonally one square at a time.
Samurai Run|Leap across rooftops. Alternate a diagonal step with a straight step, starting diagonal.
Cargo Lane|Plot a freight route. Jump exactly the distance printed under your ship in any cardinal direction.
Titan March|Your mech can stride one or two squares in a straight line. Never step on the same landing twice.
Meteor Drift|Glide in a straight line until the edge or a previous landing blocks you.
Vine Runner|Swing one step in any direction. After the first swing every landing must change colour.
Balloon Ballet|Steer two balloons to their matching rings. The blue one mirrors horizontal commands.
Flare Squadron|Return both pilots to base. Blue flies a quarter turn clockwise from your command.
Code Red|Park two ambulances. Odd commands move red and even commands move blue.
Dust Twins|Recover both rovers. Blue travels twice the distance in the opposite direction.
Beacon Keepers|Guide two boats home. Blue copies the previous command with a one-turn delay.
Polar Divide|Bring both sleds home. Red slides until stopped while blue moves one step.
Wake Patrol|Dock the fleet. Blue moves only when red is blocked.
Caldera Rescue|Find two landing pads. The helicopters swap positions after each shared step.
Alias Zero|A courier used a false name. Combine two witness lists to find the one person both saw.
The Velvet Cut|A jewel is missing. Pool the separate alibis and accuse the only suspect left.
Pier Thirteen|A smuggler left coordinates. Add the two partial readings and keep the last digit.
Midnight Vacancy|Find the occupied room. Compare guest registers and locate the only mismatch.
Borrowed Minute|A thief set two clocks. Count forward from the first clock by the second clock’s hours on a 12-hour dial.
Whiteout Files|A witness vanished. Match a compass sector from one file with a badge colour from another.
Final Encore|Two ushers saw the same row. Find the only pair of neighbours whose order was reversed and pick who moved left.
Static District|Trace a stolen transmitter. Find the only channel between the lower and upper limits that passes the divisibility test.
Raven Recall|Remember the ravens in their original flight order.
Vanishing Act|Undo the illusion by recalling every card in reverse.
Owl Watch|Read the night patrol by odd positions first, then even positions.
Phantom Signal|Recover only the even digits in broadcast order.
Lost Dynasty|Rebuild the timeline by arranging the remembered digits from smallest to largest.
Rearview|Recreate the convoy with the first vehicle moved to the end.
Snow Trace|Follow the tracks from the outside inward, alternating first remaining and last remaining.
Glass Sample|Mix the antidote. Replace each recorded digit with nine minus that digit.
Brewbound|Distil a potion with a doubling kettle and a cooling tap that removes three.
Thunder Debt|Catch a storm by tripling the charge or adding seven.
Scrap Logic|Build a serial number by appending a binary digit to a register.
Goblin Exchange|Reach a trade value by swapping the two decimal digits or adding thirteen.
Sky Tax|Pay the pirates by halving a balance rounded down or adding seventeen.
Sun Dial|Move a solar calendar with a square button or advance by one day.
Rail Split|Run a train with two engines. Add five or reflect the gauge around fifty.
Sugar Rush|Bake the perfect batch. Add the current digit sum to the temperature or add four.
Orchard Pact|Harvest exactly the requested weight with a limited number of baskets.
Dam Keepers|Balance water pressure by alternating deposits and withdrawals, starting with a deposit.
Lunar Rations|Pack the station. Multiply the selected values and match the target’s last two digits.
Double Lock|Match the vault total. The first key counts once, the second twice, and so on.
Daybreak|Align the seasons. Odd harvests count double and even harvests count once.
Gold Dividend|Make the requested payout. Only the smallest and largest selected nuggets contribute, as a product.
Hatch Protocol|Build a brood with the requested difference between its highest and lowest temperatures.
Spore Market|Fill the order. Your score is the sum of the squares of the selected prices.
Stone Lanterns|Place lanterns so no two share a row, column or diagonal.
Honeyguard|Place hives so none touch, even at a corner.
Red Panda Pass|Keep each panda in its own row and column.
Bridge Bloom|Plant only next to an existing flower after your first move. Use side neighbours.
Winter Settlement|Build cabins so every new cabin after the first touches exactly one earlier cabin by a side.
Coral Kingdom|Grow a reef without forming a solid square of four.
Wolf Territory|Place dens so no two are a knight’s jump apart.
Silent Guardians|Build a statue garden without any three statues in a horizontal or vertical run.
Tiger Shrine|Light every courtyard with torches that reach their own cell and all side neighbours.
Bamboo Radio|Broadcast across the village. Each antenna covers a whole row and column.
Giant Canyon|Cover the canyon. Each watchtower sees diagonally in all four directions and its own tile.
Cloud Harbor|Supply every island. Each airship covers its own sector and the eight around it.
Cat Concierge|Feed every cat. Each bowl serves its own tile and tiles a knight move away.
Peacock Court|Fan out a procession. Each dancer covers a two-by-two block extending down and right with wraparound.
Orchid Rain|Water every flower. Sprinklers reach two steps along each axis and their own square.
Jade Summit|Shelter every traveller. A tent covers its own square and the tile directly above and below, wrapping vertically.
Carbon Copy|Recover a manuscript by alternating letters from two typists, beginning with file A.
Backstage|Join two lyric fragments in file order, then read the whole line backwards.
Spell Loom|Cast the spell by reading the first fragment forward and the second backward.
Ink Between|Insert the second file into the first at the marked gap.
Pirate Radio|Tune the radio by taking the first letters of the words from both files in order.
Pigeon Post|Recover a message using the last letter of every word in file order.
Mapmaker|Read the numbered map fragments from lowest to highest.
Riddle Gate|Cross out each lowercase decoy. Read the remaining capitals in file order.
Fairy Ring|Compete for land. Score one point per tile plus three for every completed square of four in your colour.
Dragon Banner|Score two points per horizontal or vertical pair of your own banners.
Imperial March|Capture the imperial roads. Score four per diagonal pair of your own soldiers.
Crown Tourney|Win a row or column by a strict lead in pieces. Each won line scores five.
Stadium Lights|Draft numbered floodlights. Each friendly side neighbour subtracts four points from your combined haul per pair.
Frozen League|Claim ice floes. Every isolated piece with no friendly side neighbours scores three.
Shadow Dojo|Score a point per ninja and five extra per friendly pair a knight’s move apart.
Final Lap|Build a racing team. Only your largest side-connected group scores. Each car in it earns its printed value.
`.trim().split('\n').map((line,i)=>{
 const [name,rule]=line.split('|')
 return [name,arcadeGroups[i>>3],rule,i>=88?'12 matches':'24 stages']
})
