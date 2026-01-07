// Game State
const gameState = {
    currentScene: 'start',
    health: 100,
    inventory: [],
    visitedScenes: new Set(),
    mapPosition: { x: 0, y: 0 }, // Player position on map
    lastPathTaken: null, // Store the path that was taken to reach current scene: { fromScene, choice, path }
    previousScene: null // Track previous scene
};

// Map Configuration
const mapConfig = {
    width: 300,
    height: 200,
    scale: 1, // Scale factor for coordinates
    centerX: 150,
    centerY: 100
};

// Helper function to ensure scenes have map coordinates
function ensureSceneMapData(sceneId, scene) {
    if (!scene.mapX) scene.mapX = 0;
    if (!scene.mapY) scene.mapY = 0;
    if (!scene.choices) scene.choices = [];
    scene.choices.forEach(choice => {
        if (!choice.path) choice.path = []; // Array of {x, y} points for path drawing
    });
    return scene;
}

// Story Scenes
const scenes = {
    start: {
        text: [
            "You stand at the edge of a dark, foreboding forest. The trees loom overhead, their branches creating an impenetrable canopy that blocks out the moonlight.",
            "A cold wind whispers through the leaves, carrying with it an unsettling feeling. You hear distant sounds—perhaps an owl, or something else entirely.",
            "Three paths stretch before you into the darkness. Which will you choose?"
        ],
        choices: [
            { text: "Take the left path - it seems less overgrown", next: 'leftPath', health: 0, path: [] },
            { text: "Take the center path - the most direct route", next: 'centerPath', health: 0, path: [] },
            { text: "Take the right path - you see faint light ahead", next: 'rightPath', health: 0, path: [] }
        ],
        mapX: 50,
        mapY: 100
    },
    
    leftPath: {
        text: [
            "You venture down the left path. The undergrowth is thick, and you must push through thorny bushes.",
            "As you walk, you notice something glinting in the moonlight filtering through a gap in the canopy.",
            "You discover an old, rusted lantern. It might be useful, but it looks ancient and fragile."
        ],
        choices: [
            { text: "Pick up the lantern", next: 'lanternFound', item: 'lantern', health: -5 },
            { text: "Leave it and continue forward", next: 'leftPathContinue', health: 0 },
            { text: "Go back to the start", next: 'start', health: 0 }
        ]
    },
    
    lanternFound: {
        text: [
            "You carefully pick up the lantern. Despite its age, it feels solid in your hands.",
            "As you continue down the path, the lantern begins to glow with a faint, ethereal light.",
            "The path ahead becomes clearer, and you notice a fork in the road."
        ],
        choices: [
            { text: "Follow the path deeper into the forest", next: 'deepForest', health: 0 },
            { text: "Take a detour through the undergrowth", next: 'undergrowth', health: -10 },
            { text: "Return to the start", next: 'start', health: 0 }
        ]
    },
    
    leftPathContinue: {
        text: [
            "You leave the lantern behind and continue forward. The path becomes darker and more treacherous.",
            "Your foot catches on a root, and you stumble. You hear something large moving in the darkness ahead.",
            "A pair of glowing eyes appears in the shadows, watching you intently."
        ],
        choices: [
            { text: "Stand your ground and face whatever it is", next: 'creatureEncounter', health: -15 },
            { text: "Quickly retreat back the way you came", next: 'start', health: -5 },
            { text: "Try to hide behind a tree", next: 'hideFromCreature', health: -10 }
        ]
    },
    
    centerPath: {
        text: [
            "You take the center path. It's wide and well-trodden, suggesting many have passed this way before.",
            "The path leads to a clearing where an old stone well stands, covered in moss and vines.",
            "You hear water trickling from deep within the well. Something about it draws you closer."
        ],
        choices: [
            { text: "Look down into the well", next: 'wellLook', health: 0 },
            { text: "Search around the well for anything useful", next: 'wellSearch', health: 0 },
            { text: "Continue past the well", next: 'pastWell', health: 0 },
            { text: "Go back to the start", next: 'start', health: 0 }
        ]
    },
    
    wellLook: {
        text: [
            "You peer into the dark depths of the well. The water below reflects the faint moonlight.",
            "As you stare, you see something shimmering at the bottom—a silver key, perhaps?",
            "But the well is deep, and the water looks cold and dark."
        ],
        choices: [
            { text: "Try to reach the key (if you have rope)", next: 'wellReach', health: -10, requires: 'rope' },
            { text: "Try to reach the key anyway", next: 'wellReachFail', health: -20 },
            { text: "Leave the well and continue", next: 'pastWell', health: 0 }
        ]
    },
    
    wellSearch: {
        text: [
            "You search around the well carefully. Behind some overgrown ivy, you find a coil of old rope.",
            "The rope looks sturdy enough, though it's seen better days. It might be useful."
        ],
        choices: [
            { text: "Take the rope", next: 'ropeFound', item: 'rope', health: 0 },
            { text: "Leave it and continue", next: 'pastWell', health: 0 }
        ]
    },
    
    ropeFound: {
        text: [
            "You take the rope and coil it over your shoulder. It might come in handy.",
            "You continue down the path, rope in hand."
        ],
        choices: [
            { text: "Go back to the well to try retrieving the key", next: 'wellLook', health: 0 },
            { text: "Continue forward", next: 'pastWell', health: 0 }
        ]
    },
    
    wellReach: {
        text: [
            "Using the rope, you carefully lower yourself into the well. The water is freezing cold.",
            "You manage to grab the silver key before the cold becomes unbearable.",
            "Climbing back out, you shiver but feel accomplished. The key is ornate and ancient."
        ],
        choices: [
            { text: "Continue down the path", next: 'pastWell', health: -5, item: 'silverKey' }
        ]
    },
    
    wellReachFail: {
        text: [
            "You try to reach into the well, but it's too deep. You slip on the wet stones and fall.",
            "You manage to catch yourself, but not before scraping your hands and arms badly.",
            "The key remains out of reach. Perhaps you need a tool to retrieve it."
        ],
        choices: [
            { text: "Continue forward, nursing your wounds", next: 'pastWell', health: -15 },
            { text: "Go back to search for tools", next: 'centerPath', health: 0 }
        ]
    },
    
    pastWell: {
        text: [
            "You continue past the well. The path narrows and becomes more winding.",
            "In the distance, you see a faint light—perhaps a cabin or campfire?",
            "The forest seems to be watching you, every shadow holding potential danger."
        ],
        choices: [
            { text: "Head toward the light", next: 'cabin', health: 0 },
            { text: "Stay on the path and avoid the light", next: 'darkPath', health: 0 },
            { text: "Try to find another route", next: 'alternativeRoute', health: -5 }
        ]
    },
    
    rightPath: {
        text: [
            "You take the right path toward the faint light. As you approach, the light grows brighter.",
            "You discover a small clearing with a campfire still burning, though no one is around.",
            "Next to the fire, you see a backpack and some supplies. The fire crackles invitingly."
        ],
        choices: [
            { text: "Investigate the backpack", next: 'backpack', health: 0 },
            { text: "Sit by the fire to rest", next: 'restByFire', health: 20 },
            { text: "Continue past the camp", next: 'pastCamp', health: 0 },
            { text: "Go back to the start", next: 'start', health: 0 }
        ]
    },
    
    backpack: {
        text: [
            "You open the backpack carefully. Inside, you find a map of the forest, a compass, and a small knife.",
            "The map shows several locations marked with X's. One location is circled in red.",
            "Whoever left this here must have been exploring the forest too."
        ],
        choices: [
            { text: "Take the map and compass", next: 'mapFound', item: 'map', health: 0 },
            { text: "Take the knife", next: 'knifeFound', item: 'knife', health: 0 },
            { text: "Take everything", next: 'allItems', health: 0 },
            { text: "Leave everything and continue", next: 'pastCamp', health: 0 }
        ]
    },
    
    mapFound: {
        text: [
            "You take the map and compass. The map shows a path to what appears to be an old temple deep in the forest.",
            "The compass needle points north, helping you orient yourself."
        ],
        choices: [
            { text: "Follow the map to the temple", next: 'temple', health: 0 },
            { text: "Continue exploring", next: 'pastCamp', health: 0 }
        ]
    },
    
    knifeFound: {
        text: [
            "You take the knife. It's sharp and well-maintained. It might be useful for cutting through obstacles or defending yourself."
        ],
        choices: [
            { text: "Continue forward", next: 'pastCamp', health: 0 }
        ]
    },
    
    allItems: {
        text: [
            "You take everything from the backpack. The map shows a path to an old temple, and the knife feels reassuring in your hand.",
            "You're now better equipped for whatever lies ahead."
        ],
        choices: [
            { text: "Follow the map to the temple", next: 'temple', health: 0, item: ['map', 'knife'] },
            { text: "Continue exploring", next: 'pastCamp', health: 0 }
        ]
    },
    
    restByFire: {
        text: [
            "You sit by the warm fire and rest. The heat soothes your tired muscles, and you feel your strength returning.",
            "After a few minutes, you feel refreshed and ready to continue."
        ],
        choices: [
            { text: "Investigate the backpack", next: 'backpack', health: 0 },
            { text: "Continue forward", next: 'pastCamp', health: 0 }
        ]
    },
    
    pastCamp: {
        text: [
            "You continue past the campfire. The path becomes steeper, leading up a hill.",
            "At the top, you can see the forest stretching out before you. In the distance, you spot what looks like ruins.",
            "The way forward is clear, but something feels off about this place."
        ],
        choices: [
            { text: "Head toward the ruins", next: 'ruins', health: 0 },
            { text: "Take a different path", next: 'alternativeRoute', health: 0 },
            { text: "Go back to the camp", next: 'rightPath', health: 0 }
        ]
    },
    
    cabin: {
        text: [
            "You approach the source of the light—a small, weathered cabin. Smoke rises from the chimney.",
            "Through the window, you can see a figure moving inside. Do you dare approach?"
        ],
        choices: [
            { text: "Knock on the door", next: 'cabinKnock', health: 0 },
            { text: "Peek through the window", next: 'cabinPeek', health: 0 },
            { text: "Leave quietly and continue", next: 'darkPath', health: 0 }
        ]
    },
    
    cabinKnock: {
        text: [
            "You knock on the door. After a moment, it creaks open to reveal an old woman with kind eyes.",
            "'Traveler,' she says, 'you shouldn't be out in these woods at night. Come in, rest, and I'll tell you what I know of this forest.'",
            "She offers you warm tea and a place by her fire."
        ],
        choices: [
            { text: "Accept her hospitality", next: 'cabinRest', health: 30 },
            { text: "Politely decline and ask for directions", next: 'cabinDirections', health: 0 },
            { text: "Leave suspiciously", next: 'darkPath', health: 0 }
        ]
    },
    
    cabinRest: {
        text: [
            "You spend time with the old woman. She tells you stories of the forest and warns you of its dangers.",
            "She gives you a protective amulet before you leave. 'This will help keep you safe,' she says.",
            "Feeling refreshed and protected, you continue your journey."
        ],
        choices: [
            { text: "Continue into the forest", next: 'darkPath', health: 0, item: 'amulet' }
        ]
    },
    
    cabinDirections: {
        text: [
            "The old woman points you toward a path that leads to an ancient temple. 'But beware,' she warns, 'the temple holds both treasure and danger.'",
            "She gives you a small protective charm before you leave."
        ],
        choices: [
            { text: "Follow her directions to the temple", next: 'temple', health: 0, item: 'charm' },
            { text: "Thank her and explore elsewhere", next: 'darkPath', health: 0 }
        ]
    },
    
    cabinPeek: {
        text: [
            "You peek through the window. Inside, you see the old woman preparing something at a table.",
            "She suddenly looks up and meets your eyes. She doesn't seem angry, just curious.",
            "She gestures for you to come inside."
        ],
        choices: [
            { text: "Go inside", next: 'cabinKnock', health: 0 },
            { text: "Run away", next: 'darkPath', health: -5 }
        ]
    },
    
    darkPath: {
        text: [
            "You continue down the dark path, avoiding the cabin. The forest grows denser, and the path becomes harder to follow.",
            "You hear strange sounds—whispers in a language you don't understand, and the feeling of being watched intensifies.",
            "A fork appears ahead. One path leads deeper into darkness, the other toward what might be a clearing."
        ],
        choices: [
            { text: "Take the darker path", next: 'deeperDarkness', health: -10 },
            { text: "Head toward the clearing", next: 'clearing', health: 0 },
            { text: "Try to find your way back", next: 'lost', health: -5 }
        ]
    },
    
    deeperDarkness: {
        text: [
            "You venture into the deepest part of the forest. The darkness is almost absolute.",
            "If you have a lantern, its light barely penetrates the gloom. Without it, you're nearly blind.",
            "Something moves in the shadows ahead—something large and menacing."
        ],
        choices: [
            { text: "Face the creature (if you have a weapon)", next: 'creatureFight', health: -20, requires: 'knife' },
            { text: "Try to sneak past", next: 'sneakPast', health: -15 },
            { text: "Retreat quickly", next: 'darkPath', health: -10 }
        ]
    },
    
    creatureFight: {
        text: [
            "You brandish your knife as a massive shadow creature emerges. It's a guardian of the forest—ancient and powerful.",
            "With your weapon, you manage to drive it back, but not without taking some damage.",
            "The creature retreats into the darkness, and you find yourself at the entrance to an ancient temple."
        ],
        choices: [
            { text: "Enter the temple", next: 'temple', health: -25 }
        ]
    },
    
    sneakPast: {
        text: [
            "You try to sneak past the creature, but it senses you. It lashes out, and you barely escape.",
            "You're wounded but alive. The creature blocks your path forward, so you must find another way."
        ],
        choices: [
            { text: "Retreat and find another path", next: 'darkPath', health: -20 }
        ]
    },
    
    clearing: {
        text: [
            "You reach a moonlit clearing. In the center stands an ancient stone circle covered in moss and strange symbols.",
            "The air here feels different—charged with energy. This place is clearly significant.",
            "You notice something at the center of the circle: an ornate chest, locked tight."
        ],
        choices: [
            { text: "Try to open the chest (if you have a key)", next: 'chestOpen', health: 0, requires: 'silverKey' },
            { text: "Examine the stone circle", next: 'stoneCircle', health: 0 },
            { text: "Leave the clearing", next: 'darkPath', health: 0 }
        ]
    },
    
    chestOpen: {
        text: [
            "You use the silver key to unlock the chest. It opens with a satisfying click.",
            "Inside, you find a glowing crystal that pulses with inner light. As you touch it, you feel a surge of power.",
            "The crystal seems to be a key to something greater—perhaps the temple you've heard about?"
        ],
        choices: [
            { text: "Take the crystal and head to the temple", next: 'temple', health: 0, item: 'crystal' }
        ]
    },
    
    stoneCircle: {
        text: [
            "You examine the stone circle carefully. The symbols are ancient and seem to tell a story.",
            "You recognize some symbols from legends—this appears to be a place of power, a gateway of sorts.",
            "The chest at the center seems important, but it's locked."
        ],
        choices: [
            { text: "Search for a key", next: 'searchForKey', health: 0 },
            { text: "Try to break the chest open", next: 'breakChest', health: -10 },
            { text: "Leave the clearing", next: 'darkPath', health: 0 }
        ]
    },
    
    searchForKey: {
        text: [
            "You search around the stone circle but find nothing. The key must be elsewhere in the forest.",
            "Perhaps you should explore other areas first."
        ],
        choices: [
            { text: "Leave and explore", next: 'darkPath', health: 0 }
        ]
    },
    
    breakChest: {
        text: [
            "You try to break the chest open, but it's made of enchanted wood. Your efforts only result in splinters and cuts.",
            "The chest remains locked. You'll need the proper key."
        ],
        choices: [
            { text: "Give up and leave", next: 'darkPath', health: -10 }
        ]
    },
    
    temple: {
        text: [
            "You arrive at an ancient temple, its stone walls covered in ivy and moss. The entrance is a massive archway.",
            "Strange symbols are carved into the stone, and the air hums with ancient magic.",
            "The temple door is sealed, but you notice a crystal-shaped indentation next to it."
        ],
        choices: [
            { text: "Place the crystal in the indentation (if you have it)", next: 'templeOpen', health: 0, requires: 'crystal' },
            { text: "Try to force the door open", next: 'templeForce', health: -15 },
            { text: "Search for another way in", next: 'templeSearch', health: 0 },
            { text: "Leave the temple", next: 'darkPath', health: 0 }
        ]
    },
    
    templeOpen: {
        text: [
            "You place the crystal into the indentation. It fits perfectly, and the temple door rumbles open.",
            "Inside, you find yourself in a vast chamber filled with ancient artifacts and glowing runes.",
            "At the center of the chamber stands an altar, and upon it rests the Forest Heart—a powerful artifact that controls the forest's magic.",
            "You have a choice: take the Forest Heart and gain its power, or leave it and break the curse that binds the forest."
        ],
        choices: [
            { text: "Take the Forest Heart", next: 'endingPower', health: 0 },
            { text: "Destroy the Forest Heart to free the forest", next: 'endingFreedom', health: 0 },
            { text: "Leave it untouched", next: 'endingNeutral', health: 0 }
        ]
    },
    
    templeForce: {
        text: [
            "You try to force the door, but ancient magic repels you. You're thrown back, injured but alive.",
            "The temple is protected by powerful enchantments. You'll need to find the proper way to enter."
        ],
        choices: [
            { text: "Search for the crystal", next: 'darkPath', health: -15 },
            { text: "Give up and leave", next: 'darkPath', health: 0 }
        ]
    },
    
    templeSearch: {
        text: [
            "You search around the temple but find no other entrance. The only way in is through the sealed door.",
            "The crystal-shaped indentation suggests you need a specific key to enter."
        ],
        choices: [
            { text: "Search for the crystal", next: 'darkPath', health: 0 },
            { text: "Try to force the door anyway", next: 'templeForce', health: -15 }
        ]
    },
    
    deepForest: {
        text: [
            "With your lantern lighting the way, you venture deep into the forest. The path is treacherous but manageable.",
            "You come across an old, abandoned campsite. Among the debris, you find a journal.",
            "The journal speaks of a temple deep in the forest and a crystal that can unlock it."
        ],
        choices: [
            { text: "Take the journal", next: 'journalFound', item: 'journal', health: 0 },
            { text: "Continue forward", next: 'temple', health: 0 }
        ]
    },
    
    journalFound: {
        text: [
            "You take the journal. It contains detailed notes about the forest and the location of the temple.",
            "According to the journal, the crystal is hidden in a stone circle clearing. You now know where to find it."
        ],
        choices: [
            { text: "Head to the stone circle", next: 'clearing', health: 0 },
            { text: "Continue to the temple", next: 'temple', health: 0 }
        ]
    },
    
    undergrowth: {
        text: [
            "You push through the thick undergrowth. Thorns scratch at your arms and legs.",
            "You emerge on the other side, battered but determined. You've found a shortcut, but at a cost."
        ],
        choices: [
            { text: "Continue forward", next: 'darkPath', health: -10 }
        ]
    },
    
    creatureEncounter: {
        text: [
            "You stand your ground as a large shadow creature emerges from the darkness.",
            "Without a weapon, you're defenseless. The creature attacks, and you barely escape with your life.",
            "You retreat, wounded and shaken."
        ],
        choices: [
            { text: "Go back to the start", next: 'start', health: -30 }
        ]
    },
    
    hideFromCreature: {
        text: [
            "You hide behind a large tree, holding your breath. The creature passes by, its glowing eyes scanning the area.",
            "After what feels like an eternity, it moves on. You're safe, but shaken."
        ],
        choices: [
            { text: "Continue forward carefully", next: 'darkPath', health: -10 },
            { text: "Go back to the start", next: 'start', health: 0 }
        ]
    },
    
    alternativeRoute: {
        text: [
            "You try to find an alternative route through the forest. The going is tough, and you get lost several times.",
            "Eventually, you find yourself back on a familiar path, but you've wasted time and energy."
        ],
        choices: [
            { text: "Continue exploring", next: 'darkPath', health: -5 }
        ]
    },
    
    lost: {
        text: [
            "You try to find your way back, but the forest seems to have shifted. You're completely lost.",
            "After wandering for what feels like hours, you finally recognize a landmark and find your way back to a known path."
        ],
        choices: [
            { text: "Continue from here", next: 'darkPath', health: -10 }
        ]
    },
    
    ruins: {
        text: [
            "You reach the ruins. They appear to be the remains of an ancient settlement, now overgrown with vegetation.",
            "Among the ruins, you find an old shrine. At its base, there's an offering—a protective amulet.",
            "You also notice a path leading deeper into the forest from here."
        ],
        choices: [
            { text: "Take the amulet", next: 'ruinsAmulet', item: 'amulet', health: 0 },
            { text: "Follow the path deeper", next: 'temple', health: 0 },
            { text: "Explore the ruins more", next: 'ruinsExplore', health: 0 }
        ]
    },
    
    ruinsAmulet: {
        text: [
            "You take the amulet. It feels warm in your hand, and you sense it has protective properties.",
            "The path ahead leads toward what looks like a temple in the distance."
        ],
        choices: [
            { text: "Head to the temple", next: 'temple', health: 0 },
            { text: "Explore the ruins more", next: 'ruinsExplore', health: 0 }
        ]
    },
    
    ruinsExplore: {
        text: [
            "You explore the ruins more thoroughly. You find old carvings that tell the story of the forest's curse.",
            "According to the carvings, the Forest Heart in the temple holds the key to either controlling or freeing the forest.",
            "You now understand your ultimate goal."
        ],
        choices: [
            { text: "Head to the temple", next: 'temple', health: 0 },
            { text: "Take the amulet from the shrine", next: 'ruinsAmulet', item: 'amulet', health: 0 }
        ]
    },
    
    // Endings
    endingPower: {
        text: [
            "You take the Forest Heart. Power surges through you, and you feel the forest bend to your will.",
            "The dark forest becomes yours to command. You can shape it, control it, and use its magic as you see fit.",
            "But with great power comes great responsibility. The forest's creatures now look to you as their master.",
            "ENDING: The New Guardian",
            "You have claimed the Forest Heart and become the guardian of the dark forest. Your journey is complete, but your story has just begun."
        ],
        choices: []
    },
    
    endingFreedom: {
        text: [
            "You destroy the Forest Heart, shattering it into a thousand pieces. A great light fills the temple.",
            "The curse that bound the forest is broken. The darkness lifts, and sunlight filters through the canopy for the first time in centuries.",
            "The forest's creatures are freed from their torment, and the forest itself begins to heal.",
            "You have saved the forest, but at the cost of its ancient magic.",
            "ENDING: The Liberator",
            "You have freed the dark forest from its curse. The forest will heal, and peace will return to this ancient place."
        ],
        choices: []
    },
    
    endingNeutral: {
        text: [
            "You leave the Forest Heart untouched. Some things are better left alone, and ancient powers should remain where they are.",
            "You exit the temple and make your way back through the forest. The journey has changed you, but you've left the forest unchanged.",
            "As you reach the edge of the forest, you look back one last time. The dark forest remains, mysterious and untouched.",
            "ENDING: The Wanderer",
            "You have explored the dark forest and emerged wiser, but you chose not to interfere with its ancient magic. Sometimes, the best choice is to leave things as they are."
        ],
        choices: []
    }
};

// Game Functions
function updateDisplay() {
    const scene = scenes[gameState.currentScene];
    
    // Update story text
    const storyArea = document.getElementById('story');
    storyArea.innerHTML = scene.text.map(text => `<p class="story-text">${text}</p>`).join('');
    
    // Update choices
    const choicesArea = document.getElementById('choices');
    choicesArea.innerHTML = '';
    
    if (scene.choices && scene.choices.length > 0) {
        scene.choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.textContent = choice.text;
            
            // Check if choice has requirements
            if (choice.requires && !gameState.inventory.includes(choice.requires)) {
                button.disabled = true;
                button.textContent += ' (Requires: ' + choice.requires + ')';
            }
            
            button.onclick = () => makeChoice(choice);
            choicesArea.appendChild(button);
        });
    }
    
    // Update stats
    document.getElementById('health').textContent = Math.max(0, gameState.health);
    document.getElementById('item-count').textContent = gameState.inventory.length;
    
    // Update inventory display
    const inventoryItems = document.getElementById('inventory-items');
    if (gameState.inventory.length === 0) {
        inventoryItems.textContent = 'Empty';
    } else {
        inventoryItems.innerHTML = gameState.inventory.map(item => 
            `<span class="inventory-item">${item}</span>`
        ).join('');
    }
    
    // Check for game over
    if (gameState.health <= 0 && !scene.choices) {
        gameOver();
    }
    
    // Mark scene as visited
    gameState.visitedScenes.add(gameState.currentScene);
    
    // Update map position
    if (scene.mapX !== undefined && scene.mapY !== undefined) {
        gameState.mapPosition = { x: scene.mapX, y: scene.mapY };
    }
    
    // Render radar
    renderRadar();
}

function renderRadar() {
    const canvas = document.getElementById('radar-map');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    
    // Draw all scene locations (just dots, no paths yet)
    Object.keys(scenes).forEach(sceneId => {
        const scene = scenes[sceneId];
        if (scene.mapX !== undefined && scene.mapY !== undefined) {
            const x = scene.mapX;
            const y = scene.mapY;
            
            // Draw scene location
            ctx.fillStyle = sceneId === gameState.currentScene ? '#8b7355' : '#4a4a6a';
            ctx.fillRect(x - 3, y - 3, 6, 6);
        }
    });
    
    // Only draw the path that was TAKEN to reach the current scene (not all possible paths)
    if (gameState.lastPathTaken && gameState.lastPathTaken.path && gameState.lastPathTaken.path.length > 0) {
        const pathData = gameState.lastPathTaken;
        const fromScene = scenes[pathData.fromScene];
        
        if (fromScene && fromScene.mapX !== undefined && fromScene.mapY !== undefined) {
            const startX = fromScene.mapX;
            const startY = fromScene.mapY;
            
            // Filter out invalid points more aggressively
            // The path should represent movement FROM the scene position, so we want to filter out:
            // 1. Points at or near (0,0) - top-left corner (likely accidental)
            // 2. Points that are the same as the starting position
            // 3. Points in the top-left quadrant that are suspiciously close to (0,0)
            const validPath = pathData.path.filter((point, index) => {
                if (point.x === undefined || point.y === undefined) return false;
                
                // Filter out points in the top-left corner area (x < 30 AND y < 30)
                // This catches accidental clicks near (0,0)
                if (point.x < 30 && point.y < 30) {
                    console.log('Filtered out top-left point:', point);
                    return false;
                }
                
                // Filter out points that are the same as the starting scene position (within 15 pixels)
                const distFromStart = Math.sqrt(
                    Math.pow(point.x - startX, 2) + Math.pow(point.y - startY, 2)
                );
                if (distFromStart < 15) {
                    console.log('Filtered out point too close to start:', point, 'distance:', distFromStart);
                    return false;
                }
                
                return true;
            });
            
            console.log('Original path length:', pathData.path.length, 'Valid path length:', validPath.length);
            console.log('Start position:', startX, startY);
            console.log('Valid path points:', validPath);
            
            if (validPath.length > 0) {
                ctx.strokeStyle = '#8b7355';
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                
                // Draw the path that was taken
                validPath.forEach((point, idx) => {
                    ctx.lineTo(point.x, point.y);
                });
                
                // Draw to the current scene position to complete the path
                const currentSceneForPath = scenes[gameState.currentScene];
                if (currentSceneForPath && currentSceneForPath.mapX !== undefined && currentSceneForPath.mapY !== undefined) {
                    // Only draw to current scene if it's different from the last path point
                    const lastPathPoint = validPath[validPath.length - 1];
                    const distToScene = Math.sqrt(
                        Math.pow(lastPathPoint.x - currentSceneForPath.mapX, 2) + 
                        Math.pow(lastPathPoint.y - currentSceneForPath.mapY, 2)
                    );
                    // If the path doesn't already end at the scene, draw to it
                    if (distToScene > 10) {
                        ctx.lineTo(currentSceneForPath.mapX, currentSceneForPath.mapY);
                    }
                }
                
                ctx.stroke();
            }
        }
    } else if (gameState.lastPathTaken && gameState.lastPathTaken.fromScene) {
        // Draw straight line if no custom path but we moved from a previous scene
        const fromScene = scenes[gameState.lastPathTaken.fromScene];
        const currentSceneForPath = scenes[gameState.currentScene];
        
        if (fromScene && fromScene.mapX !== undefined && fromScene.mapY !== undefined &&
            currentSceneForPath && currentSceneForPath.mapX !== undefined && currentSceneForPath.mapY !== undefined) {
            ctx.strokeStyle = '#5a5a7a';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 2]);
            ctx.beginPath();
            ctx.moveTo(fromScene.mapX, fromScene.mapY);
            ctx.lineTo(currentSceneForPath.mapX, currentSceneForPath.mapY);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
    
    // Draw player position (current scene)
    const currentScene = scenes[gameState.currentScene];
    if (currentScene && currentScene.mapX !== undefined) {
        ctx.fillStyle = '#d4a574';
        ctx.beginPath();
        ctx.arc(currentScene.mapX, currentScene.mapY, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw pulse effect
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(currentScene.mapX, currentScene.mapY, 8, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function makeChoice(choice) {
    // Store the path that was taken BEFORE moving
    const previousScene = gameState.currentScene;
    
    // Update health
    if (choice.health !== undefined) {
        gameState.health += choice.health;
        gameState.health = Math.max(0, Math.min(100, gameState.health));
    }
    
    // Add item
    if (choice.item) {
        if (Array.isArray(choice.item)) {
            choice.item.forEach(item => {
                if (!gameState.inventory.includes(item)) {
                    gameState.inventory.push(item);
                }
            });
        } else if (!gameState.inventory.includes(choice.item)) {
            gameState.inventory.push(choice.item);
        }
    }
    
    // Store the path that was taken (for rendering on the map)
    if (choice.path && choice.path.length > 0) {
        gameState.lastPathTaken = {
            fromScene: previousScene,
            choice: choice,
            path: choice.path
        };
        
        // Log the path for debugging
        const fromScene = scenes[previousScene];
        const startPoint = fromScene && fromScene.mapX !== undefined ? 
            { x: fromScene.mapX, y: fromScene.mapY } : 
            { x: 0, y: 0 };
        const endPoint = choice.path[choice.path.length - 1];
        
        console.log('=== PATH DRAWING DEBUG ===');
        console.log('Choice text:', choice.text);
        console.log('Start point (from scene):', startPoint);
        console.log('Full path array:', choice.path);
        console.log('Raw end point (last in array):', endPoint);
        
        // Filter out invalid points (top-left corner, undefined, etc.)
        const validPath = choice.path.filter((point) => {
            if (point.x === undefined || point.y === undefined) return false;
            // Filter out points in top-left corner (likely accidental clicks)
            if (point.x < 30 && point.y < 30) return false;
            return true;
        });
        
        console.log('Valid path (after filtering):', validPath);
        
        if (validPath.length > 0) {
            const finalEndPoint = validPath[validPath.length - 1];
            console.log('Final end point (last valid point):', finalEndPoint);
            
            // ALWAYS use the end of the drawn path as the player position
            gameState.mapPosition = { x: finalEndPoint.x, y: finalEndPoint.y };
            console.log('Player position set to:', gameState.mapPosition);
        } else {
            console.warn('No valid path points found! Using raw end point.');
            gameState.mapPosition = { x: endPoint.x, y: endPoint.y };
        }
    } else {
        // Still track movement even without a custom path
        gameState.lastPathTaken = {
            fromScene: previousScene,
            choice: choice,
            path: null
        };
        
        // Fallback to next scene position if no path
        if (choice.next && scenes[choice.next]) {
            const nextScene = scenes[choice.next];
            if (nextScene.mapX !== undefined && nextScene.mapY !== undefined) {
                gameState.mapPosition = { x: nextScene.mapX, y: nextScene.mapY };
            }
        }
    }
    
    // Move to next scene
    if (choice.next && scenes[choice.next]) {
        const nextScene = scenes[choice.next];
        
        // ALWAYS update the scene coordinates to match the path end point
        // This ensures the player dot appears at the end of the drawn path
        if (choice.path && choice.path.length > 0) {
            const validPath = choice.path.filter((point) => {
                if (point.x === undefined || point.y === undefined) return false;
                if (point.x < 30 && point.y < 30) return false; // Filter top-left corner
                return true;
            });
            
            if (validPath.length > 0) {
                const lastPoint = validPath[validPath.length - 1];
                nextScene.mapX = lastPoint.x;
                nextScene.mapY = lastPoint.y;
                console.log('Updated scene coordinates to path end:', nextScene.mapX, nextScene.mapY);
                // Save the updated scene coordinates
                saveEditedScenes();
            }
        }
        
        gameState.currentScene = choice.next;
        updateDisplay();
    } else if (choice.next) {
        console.error('Next scene not found:', choice.next);
        alert('Error: The next page does not exist. Please check your page settings in the editor.');
    } else {
        // No next page set - show warning but don't crash
        alert('Warning: This choice does not have a next page set. Please set the "Next Page Number" in the editor.');
    }
}

function gameOver() {
    const storyArea = document.getElementById('story');
    storyArea.innerHTML += '<p class="story-text" style="color: #d47474; font-weight: bold;">You have succumbed to the dangers of the dark forest. Your journey ends here.</p>';
    
    const choicesArea = document.getElementById('choices');
    const restartBtn = document.createElement('button');
    restartBtn.className = 'choice-btn';
    restartBtn.textContent = 'Restart Game';
    restartBtn.onclick = restartGame;
    choicesArea.innerHTML = '';
    choicesArea.appendChild(restartBtn);
}

function saveGame() {
    const saveData = {
        currentScene: gameState.currentScene,
        health: gameState.health,
        inventory: gameState.inventory,
        visitedScenes: Array.from(gameState.visitedScenes)
    };
    localStorage.setItem('darkForestSave', JSON.stringify(saveData));
    alert('Game saved!');
}

function loadGame() {
    const saveData = localStorage.getItem('darkForestSave');
    if (saveData) {
        const data = JSON.parse(saveData);
        gameState.currentScene = data.currentScene;
        gameState.health = data.health;
        gameState.inventory = data.inventory;
        gameState.visitedScenes = new Set(data.visitedScenes);
        // Note: We don't save/load lastPathTaken - paths are only shown during active gameplay
        gameState.lastPathTaken = null;
        gameState.previousScene = null;
        updateDisplay();
        alert('Game loaded!');
    } else {
        alert('No save game found!');
    }
}

function restartGame() {
    gameState.currentScene = 'start';
    gameState.health = 100;
    gameState.inventory = [];
    gameState.visitedScenes = new Set();
    gameState.lastPathTaken = null; // Reset path tracking
    gameState.previousScene = null;
    updateDisplay();
}

// Story Editor Functions - Page Based System
let originalScenes = JSON.parse(JSON.stringify(scenes)); // Backup of original scenes
let currentEditingPage = 0;
let pageOrder = []; // Array of scene IDs in order
let pathDrawingActive = null; // {choiceIndex: number, pageIndex: number}

function loadEditedScenes() {
    const savedScenes = localStorage.getItem('darkForestEditedScenes');
    if (savedScenes) {
        try {
            const edited = JSON.parse(savedScenes);
            Object.keys(edited).forEach(key => {
                scenes[key] = edited[key];
            });
        } catch (e) {
            console.error('Error loading edited scenes:', e);
        }
    }
    
    // Load page order
    const savedOrder = localStorage.getItem('darkForestPageOrder');
    if (savedOrder) {
        pageOrder = JSON.parse(savedOrder);
    } else {
        // Initialize with only first 5 pages
        const allSceneKeys = Object.keys(scenes);
        pageOrder = allSceneKeys.slice(0, 5);
    }
}

function saveEditedScenes() {
    localStorage.setItem('darkForestEditedScenes', JSON.stringify(scenes));
    localStorage.setItem('darkForestPageOrder', JSON.stringify(pageOrder));
    alert('Story saved! Changes will persist when you reload the page.');
}

function resetToDefault() {
    if (confirm('Are you sure you want to reset all story changes? This cannot be undone.')) {
        localStorage.removeItem('darkForestEditedScenes');
        localStorage.removeItem('darkForestPageOrder');
        Object.keys(scenes).forEach(key => delete scenes[key]);
        Object.assign(scenes, JSON.parse(JSON.stringify(originalScenes)));
        // Reset to only first 5 pages
        const allSceneKeys = Object.keys(scenes);
        pageOrder = allSceneKeys.slice(0, 5);
        currentEditingPage = 0;
        renderPageList();
        editPage(0);
        alert('Story reset to default!');
    }
}

function exportStory() {
    const dataStr = JSON.stringify(scenes, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dark-forest-story.json';
    link.click();
    URL.revokeObjectURL(url);
}

function importStory() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const imported = JSON.parse(event.target.result);
                    Object.keys(imported).forEach(key => {
                        scenes[key] = imported[key];
                    });
                    if (pageOrder.length === 0) {
                        pageOrder = Object.keys(scenes);
                    }
                    saveEditedScenes();
                    renderPageList();
                    alert('Story imported successfully!');
                } catch (error) {
                    alert('Error importing story: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

function addNewPage() {
    const newSceneId = `page${pageOrder.length + 1}`;
    const newScene = {
        text: ['Enter your story here...'],
        choices: [
            { text: '', next: '', health: 0, path: [] },
            { text: '', next: '', health: 0, path: [] },
            { text: '', next: '', health: 0, path: [] },
            { text: '', next: '', health: 0, path: [] }
        ],
        mapX: 50 + (pageOrder.length * 30),
        mapY: 50 + (pageOrder.length * 20)
    };
    
    scenes[newSceneId] = newScene;
    pageOrder.push(newSceneId);
    saveEditedScenes();
    renderPageList();
    editPage(pageOrder.length - 1);
}

function openEditor() {
    document.getElementById('editor-modal').classList.remove('hidden');
    if (pageOrder.length === 0) {
        pageOrder = Object.keys(scenes);
    }
    renderPageList();
    if (pageOrder.length > 0) {
        editPage(currentEditingPage);
    }
}

function closeEditor() {
    document.getElementById('editor-modal').classList.add('hidden');
    pathDrawingActive = null;
}

function renderPageList() {
    const pageList = document.getElementById('page-list');
    pageList.innerHTML = '';
    
    pageOrder.forEach((sceneId, index) => {
        const scene = scenes[sceneId] || { text: ['Empty page'] };
        const preview = scene.text && scene.text.length > 0 ? scene.text[0].substring(0, 40) + '...' : 'Empty page';
        
        const item = document.createElement('div');
        item.className = 'page-item';
        if (currentEditingPage === index) {
            item.classList.add('active');
        }
        item.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="flex: 1;" onclick="editPage(${index})">
                    <div class="page-item-number">Page ${index + 1}</div>
                    <div class="page-item-preview">${preview}</div>
                </div>
                ${sceneId !== 'start' ? `<button class="btn-remove" onclick="event.stopPropagation(); deletePage(${index})" style="padding: 5px 10px; font-size: 0.8em;" title="Delete page">🗑️</button>` : ''}
            </div>
        `;
        pageList.appendChild(item);
    });
    
    // Update navigation buttons
    document.getElementById('prev-page-btn').disabled = currentEditingPage === 0;
    document.getElementById('next-page-btn').disabled = currentEditingPage >= pageOrder.length - 1;
}

function editPage(pageIndex) {
    if (pageIndex < 0 || pageIndex >= pageOrder.length) return;
    
    currentEditingPage = pageIndex;
    const sceneId = pageOrder[pageIndex];
    const scene = scenes[sceneId] || { text: [''], choices: [] };
    const form = document.getElementById('editor-form');
    
    // Ensure exactly 4 choices
    while (!scene.choices || scene.choices.length < 4) {
        if (!scene.choices) scene.choices = [];
        scene.choices.push({ text: '', next: '', health: 0, path: [] });
    }
    scene.choices = scene.choices.slice(0, 4); // Limit to 4
    
    // Ensure map coordinates exist
    if (scene.mapX === undefined) scene.mapX = 50 + (pageIndex * 30);
    if (scene.mapY === undefined) scene.mapY = 50 + (pageIndex * 20);
    
    form.innerHTML = `
        <div class="editor-section">
            <h3>Page ${pageIndex + 1}</h3>
            <div class="editor-row">
                <div>
                    <label class="editor-label">Scene ID:</label>
                    <input type="text" id="page-scene-id" class="editor-input" value="${sceneId}" ${sceneId === 'start' ? 'readonly' : ''}>
                </div>
                <div>
                    <label class="editor-label">Map Position (X, Y):</label>
                    <div style="display: flex; gap: 5px;">
                        <input type="number" id="page-map-x" class="editor-input" value="${scene.mapX || 0}" style="width: 80px;">
                        <input type="number" id="page-map-y" class="editor-input" value="${scene.mapY || 0}" style="width: 80px;">
                    </div>
                </div>
            </div>
        </div>
        
        <div class="editor-section">
            <h3>Story Content</h3>
            <label class="editor-label">Paragraph:</label>
            <textarea id="page-story-text" class="editor-textarea large">${(scene.text && scene.text.length > 0) ? scene.text.join('\n\n') : ''}</textarea>
            <small style="color: #888;">(Use double line breaks to separate paragraphs)</small>
        </div>
        
        <div class="editor-section">
            <h3>Choices (4 Required)</h3>
            ${[0, 1, 2, 3].map(idx => renderChoiceEditor(idx, scene.choices[idx] || { text: '', next: '', health: 0, path: [] }, pageIndex)).join('')}
        </div>
        
        <div class="editor-section">
            <h3>Navigation</h3>
            <div style="display: flex; gap: 10px;">
                <button class="btn-secondary" onclick="navigateToPage(${Math.max(0, pageIndex - 1)})" ${pageIndex === 0 ? 'disabled' : ''}>◀ Previous Page</button>
                <button class="btn-secondary" onclick="navigateToPage(${Math.min(pageOrder.length - 1, pageIndex + 1)})" ${pageIndex >= pageOrder.length - 1 ? 'disabled' : ''}>Next Page ▶</button>
                <button class="btn-secondary" onclick="openEditor()">📋 Menu</button>
            </div>
        </div>
        
        <div style="margin-top: 20px;">
            <button class="btn-primary" onclick="savePage(${pageIndex})">💾 Save Page</button>
            <button class="btn-secondary" onclick="deletePage(${pageIndex})" ${sceneId === 'start' ? 'disabled' : ''}>🗑️ Delete Page</button>
        </div>
    `;
    
    renderPageList();
    renderRadar(); // Update radar when editing
}

function navigateToPage(pageIndex) {
    if (pageIndex >= 0 && pageIndex < pageOrder.length) {
        editPage(pageIndex);
    }
}

function renderChoiceEditor(index, choice, pageIndex) {
    const pathData = choice.path ? JSON.stringify(choice.path) : '[]';
    // Find the page number for the next scene
    let nextPageNum = '';
    if (choice.next) {
        const nextPageIdx = pageOrder.indexOf(choice.next);
        if (nextPageIdx >= 0) {
            nextPageNum = (nextPageIdx + 1).toString();
        }
    }
    return `
        <div class="choice-editor">
            <div class="choice-header">
                <span class="choice-number">Choice ${index + 1}</span>
            </div>
            <div>
                <label class="editor-label">Choice Text:</label>
                <input type="text" class="editor-input" id="choice-text-${index}" value="${choice.text || ''}" placeholder="What the player sees">
            </div>
            <div class="editor-row">
                <div>
                    <label class="editor-label">Next Page Number:</label>
                    <input type="number" class="editor-input" id="choice-next-page-${index}" value="${nextPageNum}" placeholder="Page # (or leave empty)">
                </div>
                <div>
                    <label class="editor-label">Health Change:</label>
                    <input type="number" class="editor-input" id="choice-health-${index}" value="${choice.health || 0}" placeholder="0">
                </div>
            </div>
            <div class="editor-row">
                <div>
                    <label class="editor-label">Item (if given):</label>
                    <input type="text" class="editor-input" id="choice-item-${index}" value="${choice.item || ''}" placeholder="Item name or leave empty">
                </div>
                <div>
                    <label class="editor-label">Requires Item:</label>
                    <input type="text" class="editor-input" id="choice-requires-${index}" value="${choice.requires || ''}" placeholder="Item name or leave empty">
                </div>
            </div>
            <div class="path-editor">
                <div class="path-editor-header">
                    <label class="editor-label">Path Drawing:</label>
                    <button class="btn-secondary" onclick="togglePathDrawing(${index}, ${pageIndex})" id="path-btn-${index}">✏️ Draw Path</button>
                </div>
                <div class="path-canvas-container" id="path-container-${index}" style="display: none;">
                    <canvas id="path-canvas-${index}" width="300" height="200"></canvas>
                    <div class="path-controls">
                        <button onclick="clearPath(${index})">Clear</button>
                        <button onclick="finishPathDrawing(${index}, ${pageIndex})">Done</button>
                    </div>
                    <input type="hidden" id="path-data-${index}" value='${pathData}'>
                </div>
            </div>
        </div>
    `;
}

// Path Drawing Functions
function togglePathDrawing(choiceIndex, pageIndex) {
    const container = document.getElementById(`path-container-${choiceIndex}`);
    const btn = document.getElementById(`path-btn-${choiceIndex}`);
    
    if (pathDrawingActive && pathDrawingActive.choiceIndex === choiceIndex) {
        // Deactivate
        container.style.display = 'none';
        btn.textContent = '✏️ Draw Path';
        pathDrawingActive = null;
    } else {
        // Activate this one
        if (pathDrawingActive) {
            const prevContainer = document.getElementById(`path-container-${pathDrawingActive.choiceIndex}`);
            const prevBtn = document.getElementById(`path-btn-${pathDrawingActive.choiceIndex}`);
            if (prevContainer) prevContainer.style.display = 'none';
            if (prevBtn) prevBtn.textContent = '✏️ Draw Path';
        }
        
        container.style.display = 'block';
        btn.textContent = '⏸️ Stop Drawing';
        pathDrawingActive = { choiceIndex, pageIndex };
        
        // Initialize canvas
        initPathCanvas(choiceIndex, pageIndex);
    }
}

function initPathCanvas(choiceIndex, pageIndex) {
    const canvas = document.getElementById(`path-canvas-${choiceIndex}`);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const sceneId = pageOrder[pageIndex];
    const scene = scenes[sceneId] || {};
    const choice = (scene.choices && scene.choices[choiceIndex]) || { path: [] };
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    
    // Draw existing path
    if (choice.path && choice.path.length > 0) {
        ctx.strokeStyle = '#8b7355';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(choice.path[0].x, choice.path[0].y);
        for (let i = 1; i < choice.path.length; i++) {
            ctx.lineTo(choice.path[i].x, choice.path[i].y);
        }
        ctx.stroke();
        
        // Draw points
        choice.path.forEach(point => {
            ctx.fillStyle = '#d4a574';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    // Draw current scene position
    if (scene.mapX !== undefined && scene.mapY !== undefined) {
        ctx.fillStyle = '#5a5a7a';
        ctx.beginPath();
        ctx.arc(scene.mapX, scene.mapY, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Drawing functionality
    let isDrawing = false;
    let currentPath = choice.path ? [...choice.path] : [];
    
    canvas.onmousedown = (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        currentPath.push({ x, y });
        drawPath();
    };
    
    canvas.onmousemove = (e) => {
        if (isDrawing) {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            currentPath.push({ x, y });
            drawPath();
        }
    };
    
    canvas.onmouseup = () => {
        isDrawing = false;
    };
    
    function drawPath() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Redraw grid
        ctx.strokeStyle = '#2a2a3a';
        ctx.lineWidth = 1;
        for (let x = 0; x <= canvas.width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= canvas.height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Draw current scene
        if (scene.mapX !== undefined && scene.mapY !== undefined) {
            ctx.fillStyle = '#5a5a7a';
            ctx.beginPath();
            ctx.arc(scene.mapX, scene.mapY, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw path - start from scene position, then draw the path
        if (currentPath.length > 0) {
            ctx.strokeStyle = '#8b7355';
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            // Start from the scene position if it exists
            if (scene.mapX !== undefined && scene.mapY !== undefined) {
                ctx.moveTo(scene.mapX, scene.mapY);
            } else {
                ctx.moveTo(currentPath[0].x, currentPath[0].y);
            }
            
            // Draw the path points
            for (let i = 0; i < currentPath.length; i++) {
                ctx.lineTo(currentPath[i].x, currentPath[i].y);
            }
            ctx.stroke();
            
            // Draw points
            currentPath.forEach(point => {
                ctx.fillStyle = '#d4a574';
                ctx.beginPath();
                ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        
        // Update hidden input
        document.getElementById(`path-data-${choiceIndex}`).value = JSON.stringify(currentPath);
    }
}

function clearPath(choiceIndex) {
    const canvas = document.getElementById(`path-canvas-${choiceIndex}`);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Redraw grid
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    
    document.getElementById(`path-data-${choiceIndex}`).value = '[]';
    initPathCanvas(choiceIndex, currentEditingPage);
}

function finishPathDrawing(choiceIndex, pageIndex) {
    const pathDataInput = document.getElementById(`path-data-${choiceIndex}`);
    if (!pathDataInput) {
        console.error('Path data input not found for choice', choiceIndex);
        return;
    }
    
    const pathData = pathDataInput.value;
    const sceneId = pageOrder[pageIndex];
    if (!scenes[sceneId]) scenes[sceneId] = { text: [''], choices: [] };
    if (!scenes[sceneId].choices) scenes[sceneId].choices = [];
    if (!scenes[sceneId].choices[choiceIndex]) scenes[sceneId].choices[choiceIndex] = {};
    
    try {
        const path = pathData ? JSON.parse(pathData) : [];
        scenes[sceneId].choices[choiceIndex].path = Array.isArray(path) ? path : [];
        console.log('Path saved for choice', choiceIndex, 'on page', pageIndex, ':', scenes[sceneId].choices[choiceIndex].path);
        saveEditedScenes(); // Save immediately when path is finished
    } catch (e) {
        console.error('Error parsing path data:', e);
        scenes[sceneId].choices[choiceIndex].path = [];
    }
    
    togglePathDrawing(choiceIndex, pageIndex);
    renderRadar(); // Update radar to show the new path
    alert('Path saved! Don\'t forget to set the "Next Page Number" and click "Save Page" to complete the setup.');
}

function savePage(pageIndex) {
    if (pageIndex < 0 || pageIndex >= pageOrder.length) return;
    
    const sceneIdInput = document.getElementById('page-scene-id');
    const newSceneId = sceneIdInput.value.trim();
    
    if (!newSceneId) {
        alert('Scene ID cannot be empty!');
        return;
    }
    
    // Get story text
    const storyText = document.getElementById('page-story-text').value.trim();
    if (!storyText) {
        alert('Story text cannot be empty!');
        return;
    }
    const textParas = storyText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    
    // Get map coordinates
    const mapX = parseInt(document.getElementById('page-map-x').value) || 0;
    const mapY = parseInt(document.getElementById('page-map-y').value) || 0;
    
    // Collect choices (exactly 4)
    const choices = [];
    for (let idx = 0; idx < 4; idx++) {
        const text = document.getElementById(`choice-text-${idx}`).value.trim();
        const nextPageNum = document.getElementById(`choice-next-page-${idx}`).value.trim();
        const health = parseInt(document.getElementById(`choice-health-${idx}`).value) || 0;
        const item = document.getElementById(`choice-item-${idx}`).value.trim();
        const requires = document.getElementById(`choice-requires-${idx}`).value.trim();
        const pathData = document.getElementById(`path-data-${idx}`).value;
        
        let nextSceneId = '';
        if (nextPageNum) {
            const nextPageIdx = parseInt(nextPageNum) - 1;
            if (nextPageIdx >= 0 && nextPageIdx < pageOrder.length) {
                nextSceneId = pageOrder[nextPageIdx];
            }
        }
        
        let path = [];
        if (pathData) {
            try {
                path = JSON.parse(pathData);
                if (!Array.isArray(path)) path = [];
            } catch (e) {
                console.error('Error parsing path data:', e);
                path = [];
            }
        }
        
        const choice = {
            text: text || `Choice ${idx + 1}`,
            next: nextSceneId,
            health: health,
            path: path
        };
        
        if (item) choice.item = item;
        if (requires) choice.requires = requires;
        
        choices.push(choice);
    }
    
    // Create/update scene
    const scene = {
        text: textParas,
        choices: choices,
        mapX: mapX,
        mapY: mapY
    };
    
    // If scene ID changed, update page order
    const oldSceneId = pageOrder[pageIndex];
    if (newSceneId !== oldSceneId && oldSceneId !== 'start') {
        // Update all references to this scene
        Object.keys(scenes).forEach(key => {
            if (scenes[key].choices) {
                scenes[key].choices.forEach(choice => {
                    if (choice.next === oldSceneId) {
                        choice.next = newSceneId;
                    }
                });
            }
        });
        pageOrder[pageIndex] = newSceneId;
        delete scenes[oldSceneId];
    }
    
    scenes[newSceneId] = scene;
    
    // Ensure all referenced next scenes have map coordinates
    choices.forEach(choice => {
        if (choice.next && scenes[choice.next]) {
            const nextScene = scenes[choice.next];
            if (nextScene.mapX === undefined) {
                const nextPageIdx = pageOrder.indexOf(choice.next);
                if (nextPageIdx >= 0) {
                    nextScene.mapX = 50 + (nextPageIdx * 30);
                    nextScene.mapY = 50 + (nextPageIdx * 20);
                }
            }
        }
    });
    
    // Warn if choices have paths but no next page
    let hasWarning = false;
    choices.forEach((choice, idx) => {
        if (choice.path && choice.path.length > 0 && !choice.next) {
            console.warn(`Choice ${idx + 1} has a path but no next page set`);
            hasWarning = true;
        }
    });
    
    saveEditedScenes();
    renderPageList();
    editPage(pageIndex);
    renderRadar();
    
    if (hasWarning) {
        alert('Page saved! Warning: Some choices have paths drawn but no "Next Page Number" set. Navigation will not work until you set the next page number.');
    } else {
        alert('Page saved!');
    }
}

function deletePage(pageIndex) {
    if (pageIndex < 0 || pageIndex >= pageOrder.length) return;
    
    const sceneId = pageOrder[pageIndex];
    if (sceneId === 'start') {
        alert('Cannot delete the start page!');
        return;
    }
    
    if (confirm(`Are you sure you want to delete Page ${pageIndex + 1}? This cannot be undone.`)) {
        // Remove from page order
        pageOrder.splice(pageIndex, 1);
        
        // Clean up references to this scene in all choices
        Object.keys(scenes).forEach(key => {
            if (scenes[key].choices) {
                scenes[key].choices.forEach(choice => {
                    if (choice.next === sceneId) {
                        choice.next = ''; // Clear the reference
                    }
                });
            }
        });
        
        // Delete scene
        delete scenes[sceneId];
        
        // Update current editing page
        if (currentEditingPage >= pageOrder.length) {
            currentEditingPage = Math.max(0, pageOrder.length - 1);
        }
        
        saveEditedScenes();
        renderPageList();
        if (pageOrder.length > 0) {
            editPage(currentEditingPage);
        } else {
            document.getElementById('editor-form').innerHTML = '<p class="editor-placeholder">No pages. Add a new page to start.</p>';
        }
        renderRadar();
        alert('Page deleted!');
    }
}

// Make functions globally available for onclick handlers
window.togglePathDrawing = togglePathDrawing;
window.clearPath = clearPath;
window.finishPathDrawing = finishPathDrawing;
window.savePage = savePage;
window.deletePage = deletePage;
window.navigateToPage = navigateToPage;

// Title management functions
function saveCustomTitle() {
    const titleElement = document.getElementById('game-title');
    const customTitle = titleElement.textContent.trim();
    localStorage.setItem('darkForestCustomTitle', customTitle);
}

function loadCustomTitle() {
    const savedTitle = localStorage.getItem('darkForestCustomTitle');
    if (savedTitle) {
        document.getElementById('game-title').textContent = savedTitle;
    }
}

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    // Load any edited scenes
    loadEditedScenes();
    
    // Ensure all scenes have map data
    Object.keys(scenes).forEach(key => {
        ensureSceneMapData(key, scenes[key]);
    });
    
    updateDisplay();
    // Load any edited scenes
    loadEditedScenes();
    
    // Load custom title
    loadCustomTitle();
    
    updateDisplay();
    
    document.getElementById('save-btn').onclick = saveGame;
    document.getElementById('load-btn').onclick = loadGame;
    document.getElementById('restart-btn').onclick = restartGame;
    
    // Editor functionality
    document.getElementById('editor-toggle').onclick = openEditor;
    document.getElementById('close-editor').onclick = closeEditor;
    document.getElementById('save-story-btn').onclick = saveEditedScenes;
    document.getElementById('reset-story-btn').onclick = resetToDefault;
    document.getElementById('export-story-btn').onclick = exportStory;
    document.getElementById('import-story-btn').onclick = importStory;
    document.getElementById('prev-page-btn').onclick = () => navigateToPage(Math.max(0, currentEditingPage - 1));
    document.getElementById('next-page-btn').onclick = () => navigateToPage(Math.min(pageOrder.length - 1, currentEditingPage + 1));
    document.getElementById('add-page-btn').onclick = addNewPage;
    
    // Close editor on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('editor-modal').classList.contains('hidden')) {
            closeEditor();
        }
    });
});

