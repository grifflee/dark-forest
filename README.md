# 🌲 Dark Forest - Text Adventure Game

A text-based adventure game set in a mysterious, dark forest. Explore branching paths, collect items, make choices that affect your journey, and discover multiple endings.

## Features

- **Branching Narrative**: Multiple paths and choices that affect your journey
- **Inventory System**: Collect items like lanterns, keys, maps, and magical artifacts
- **Health System**: Your choices affect your health - manage it wisely
- **Multiple Endings**: Three different endings based on your choices
- **Save/Load**: Save your progress and continue later
- **Atmospheric UI**: Dark, immersive design that matches the forest theme

## How to Play

1. Open `index.html` in a web browser
2. Read the story text and choose your actions by clicking the buttons
3. Explore different paths and collect items
4. Make choices that will lead you to one of three endings:
   - **The New Guardian**: Claim the Forest Heart and gain power
   - **The Liberator**: Free the forest from its curse
   - **The Wanderer**: Leave the forest unchanged

## Game Mechanics

- **Health**: Starts at 100. Some actions will reduce your health. If it reaches 0, the game ends.
- **Inventory**: Collect items throughout your journey. Some choices require specific items.
- **Choices**: Your decisions matter! Different paths lead to different outcomes.

## Tips

- Explore thoroughly - items found in one area might be needed in another
- Pay attention to the story - clues are hidden in the narrative
- Save your game regularly using the "Save Game" button
- Some choices are locked until you have the required items
- There are multiple ways to reach the temple - experiment with different paths

## Technical Details

- Pure HTML, CSS, and JavaScript - no dependencies required
- Uses localStorage for save/load functionality
- Responsive design that works on desktop and mobile devices
- No server required - can be run locally or hosted anywhere

## File Structure

```
dark forest/
├── index.html    # Main HTML structure
├── style.css     # Styling and theme
├── game.js       # Game logic and story
└── README.md     # This file
```

## Running the Game

### Option 1: Using the Web Server (Recommended)

1. **Start the server:**
   ```bash
   ./start.sh
   ```
   Or if you prefer Python directly:
   ```bash
   python3 server.py
   ```

2. **Access the game:**
   - Open your browser and go to: `http://localhost:8000`
   - The server will also display your network IP address if you want to access it from other devices on your network

3. **Stop the server:**
   - Press `Ctrl+C` in the terminal

### Option 2: Direct File Access

Simply open `index.html` in any modern web browser. No installation or setup required!

**Note:** Using the web server (Option 1) is recommended as it provides better compatibility and allows access from other devices on your network.

## Customization

The game is fully customizable:
- Edit `game.js` to modify the story, add new scenes, or change game mechanics
- Modify `style.css` to change the visual theme
- Add new items, choices, or endings by editing the `scenes` object in `game.js`

Enjoy your journey through the Dark Forest! 🌲

