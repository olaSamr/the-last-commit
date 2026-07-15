// sprites.js - procedural pixel art generation
// no external assets needed. we generate everything with canvas.
// each sprite is a small canvas that gets converted to a phaser texture.
// it's like MS Paint but automated and somehow worse.

class SpriteGenerator {
    constructor(scene) {
        this.scene = scene;
    }

    // utility: create a canvas, draw on it, register as texture
    createTexture(key, width, height, drawFn) {
        if (this.scene.textures.exists(key)) return;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        drawFn(ctx, width, height);
        this.scene.textures.addCanvas(key, canvas);
    }

    generateAll() {
        this.generatePlayer();
        this.generateEnemies();
        this.generateNPCs();
        this.generateTiles();
        this.generateItems();
        this.generateEffects();
        this.generateUI();
    }

    generatePlayer() {
        // player sprite - 32x32 pixel developer with a laptop bag
        // four directions for walking animation
        const directions = ['down', 'up', 'left', 'right'];
        const frames = 3; // idle, walk1, walk2

        directions.forEach((dir, dirIdx) => {
            for (let frame = 0; frame < frames; frame++) {
                this.createTexture(`player_${dir}_${frame}`, 32, 32, (ctx) => {
                    // body - hoodie (because of course)
                    ctx.fillStyle = '#2d5a27'; // dark green hoodie
                    ctx.fillRect(8, 12, 16, 14);

                    // head
                    ctx.fillStyle = '#f4c67a'; // skin tone
                    ctx.fillRect(10, 4, 12, 10);

                    // hair - messy dev hair
                    ctx.fillStyle = '#3d2817';
                    ctx.fillRect(9, 2, 14, 5);
                    ctx.fillRect(8, 3, 2, 4);

                    // eyes depend on direction
                    ctx.fillStyle = '#1a1a2e';
                    if (dir === 'down') {
                        ctx.fillRect(12, 8, 3, 3);
                        ctx.fillRect(18, 8, 3, 3);
                        // glasses
                        ctx.strokeStyle = '#666';
                        ctx.lineWidth = 1;
                        ctx.strokeRect(11, 7, 5, 4);
                        ctx.strokeRect(17, 7, 5, 4);
                    } else if (dir === 'up') {
                        // back of head, just hair
                        ctx.fillStyle = '#3d2817';
                        ctx.fillRect(10, 4, 12, 10);
                    } else if (dir === 'left') {
                        ctx.fillRect(10, 8, 3, 3);
                        ctx.strokeStyle = '#666';
                        ctx.lineWidth = 1;
                        ctx.strokeRect(9, 7, 5, 4);
                    } else {
                        ctx.fillRect(19, 8, 3, 3);
                        ctx.strokeStyle = '#666';
                        ctx.lineWidth = 1;
                        ctx.strokeRect(18, 7, 5, 4);
                    }

                    // legs - jeans
                    ctx.fillStyle = '#2b4570';
                    ctx.fillRect(10, 26, 5, 6);
                    ctx.fillRect(17, 26, 5, 6);

                    // walk animation offset
                    if (frame === 1) {
                        ctx.fillStyle = '#2b4570';
                        ctx.clearRect(10, 26, 5, 6);
                        ctx.clearRect(17, 26, 5, 6);
                        ctx.fillRect(9, 26, 5, 6);
                        ctx.fillRect(18, 26, 5, 6);
                    } else if (frame === 2) {
                        ctx.fillStyle = '#2b4570';
                        ctx.clearRect(10, 26, 5, 6);
                        ctx.clearRect(17, 26, 5, 6);
                        ctx.fillRect(11, 26, 5, 6);
                        ctx.fillRect(16, 26, 5, 6);
                    }

                    // laptop bag strap
                    ctx.fillStyle = '#4a4a4a';
                    ctx.fillRect(7, 13, 2, 10);
                });
            }
        });
    }

    generateEnemies() {
        // null_pointer - a floating question mark with angry eyes
        this.createTexture('enemy_null_pointer', 32, 32, (ctx) => {
            ctx.fillStyle = '#ff4444';
            // body is a "?" shape
            ctx.fillRect(12, 4, 10, 4);
            ctx.fillRect(18, 8, 4, 6);
            ctx.fillRect(12, 12, 10, 4);
            ctx.fillRect(12, 16, 4, 6);
            ctx.fillRect(12, 24, 4, 4);
            // angry eyes
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(14, 7, 3, 2);
            ctx.fillRect(20, 7, 3, 2);
        });

        // syntax_error - red squiggly line creature
        this.createTexture('enemy_syntax_error', 32, 32, (ctx) => {
            ctx.fillStyle = '#ff3333';
            // wavy body
            for (let x = 2; x < 30; x += 4) {
                const y = 14 + Math.sin(x * 0.5) * 4;
                ctx.fillRect(x, y, 4, 4);
            }
            // angry pixel eyes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(8, 10, 4, 4);
            ctx.fillRect(20, 10, 4, 4);
            ctx.fillStyle = '#000000';
            ctx.fillRect(10, 11, 2, 2);
            ctx.fillRect(22, 11, 2, 2);
            // legs (it skitters)
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(4, 22, 2, 6);
            ctx.fillRect(12, 22, 2, 6);
            ctx.fillRect(20, 22, 2, 6);
            ctx.fillRect(28, 22, 2, 6);
        });

        // race_condition - two overlapping ghost-like sprites
        this.createTexture('enemy_race_condition', 32, 32, (ctx) => {
            // first ghost (blue)
            ctx.fillStyle = 'rgba(100, 149, 237, 0.7)';
            ctx.fillRect(2, 4, 14, 18);
            ctx.fillRect(4, 22, 4, 4);
            ctx.fillRect(10, 22, 4, 4);
            // second ghost (purple, overlapping)
            ctx.fillStyle = 'rgba(186, 85, 211, 0.7)';
            ctx.fillRect(16, 6, 14, 18);
            ctx.fillRect(18, 24, 4, 4);
            ctx.fillRect(24, 24, 4, 4);
            // eyes on both
            ctx.fillStyle = '#fff';
            ctx.fillRect(5, 9, 3, 3);
            ctx.fillRect(11, 9, 3, 3);
            ctx.fillRect(19, 11, 3, 3);
            ctx.fillRect(25, 11, 3, 3);
        });

        // memory_leak - a dripping green blob that gets bigger
        this.createTexture('enemy_memory_leak', 32, 32, (ctx) => {
            ctx.fillStyle = '#00cc44';
            // amorphous blob shape
            ctx.fillRect(8, 6, 16, 16);
            ctx.fillRect(6, 8, 20, 12);
            ctx.fillRect(10, 22, 4, 4);
            ctx.fillRect(18, 22, 4, 4);
            ctx.fillRect(14, 24, 4, 6);
            // drips
            ctx.fillStyle = '#00ff55';
            ctx.fillRect(8, 26, 2, 4);
            ctx.fillRect(22, 24, 2, 4);
            // face
            ctx.fillStyle = '#003311';
            ctx.fillRect(11, 11, 3, 3);
            ctx.fillRect(18, 11, 3, 3);
            ctx.fillRect(12, 16, 8, 2);
        });

        // infinite_loop - a snake eating its own tail (ouroboros)
        this.createTexture('enemy_infinite_loop', 32, 32, (ctx) => {
            ctx.fillStyle = '#ff8800';
            // circular body
            for (let angle = 0; angle < Math.PI * 2; angle += 0.3) {
                const x = 16 + Math.cos(angle) * 10;
                const y = 16 + Math.sin(angle) * 10;
                ctx.fillRect(x - 2, y - 2, 5, 5);
            }
            // head eating tail
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(24, 12, 6, 6);
            ctx.fillStyle = '#000';
            ctx.fillRect(26, 13, 2, 2);
        });

        // segfault - glitchy corrupted sprite
        this.createTexture('enemy_segfault', 32, 32, (ctx) => {
            // glitch effect - random colored blocks
            const colors = ['#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#ffff00'];
            for (let y = 0; y < 32; y += 4) {
                for (let x = 0; x < 32; x += 4) {
                    if (Math.random() > 0.3) {
                        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                        ctx.fillRect(x + (Math.random() * 4 - 2), y, 4, 4);
                    }
                }
            }
            // skull-like face in the middle
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(10, 8, 12, 12);
            ctx.fillStyle = '#000000';
            ctx.fillRect(12, 11, 3, 4);
            ctx.fillRect(18, 11, 3, 4);
            ctx.fillRect(13, 17, 7, 2);
        });

        // deprecated_api - old dusty looking thing
        this.createTexture('enemy_deprecated', 32, 32, (ctx) => {
            // old scroll/document shape
            ctx.fillStyle = '#8b7355';
            ctx.fillRect(6, 4, 20, 24);
            ctx.fillStyle = '#d4c5a9';
            ctx.fillRect(8, 6, 16, 20);
            // strikethrough text lines
            ctx.fillStyle = '#666';
            for (let y = 9; y < 24; y += 3) {
                ctx.fillRect(10, y, 12, 1);
                ctx.fillStyle = '#cc0000';
                ctx.fillRect(9, y, 14, 1); // red strikethrough
                ctx.fillStyle = '#666';
            }
            // angry eyes above
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(12, 2, 3, 3);
            ctx.fillRect(19, 2, 3, 3);
        });

        // BOSS: tech_debt_monster - big scary amalgamation
        this.createTexture('boss_tech_debt', 64, 64, (ctx) => {
            // massive dark body made of accumulated bad code
            ctx.fillStyle = '#1a0a2e';
            ctx.fillRect(8, 12, 48, 44);
            ctx.fillRect(12, 8, 40, 8);
            // glowing red eyes
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(18, 20, 8, 8);
            ctx.fillRect(38, 20, 8, 8);
            // inner glow
            ctx.fillStyle = '#ff4444';
            ctx.fillRect(20, 22, 4, 4);
            ctx.fillRect(40, 22, 4, 4);
            // jagged mouth
            ctx.fillStyle = '#330066';
            ctx.fillRect(16, 36, 32, 8);
            ctx.fillStyle = '#ff0000';
            for (let x = 16; x < 48; x += 6) {
                ctx.fillRect(x, 36, 3, 4); // teeth
            }
            // tentacles of spaghetti code
            ctx.fillStyle = '#2d1b4e';
            ctx.fillRect(2, 30, 8, 4);
            ctx.fillRect(54, 30, 8, 4);
            ctx.fillRect(0, 40, 10, 4);
            ctx.fillRect(54, 40, 10, 4);
            // "TODO" and "FIXME" text decorations
            ctx.fillStyle = '#ffff00';
            ctx.font = '6px monospace';
            ctx.fillText('TODO', 14, 52);
            ctx.fillText('HACK', 34, 52);
            ctx.fillText('FIXME', 20, 60);
        });

        // BOSS: race_condition_boss - bigger, meaner version
        this.createTexture('boss_race_condition', 64, 64, (ctx) => {
            // multiple overlapping thread-ghosts
            const ghostColors = [
                'rgba(255, 100, 100, 0.6)',
                'rgba(100, 100, 255, 0.6)',
                'rgba(100, 255, 100, 0.6)',
                'rgba(255, 255, 100, 0.6)'
            ];
            ghostColors.forEach((color, i) => {
                ctx.fillStyle = color;
                const offset = i * 8;
                ctx.fillRect(8 + offset, 6 + i * 3, 24, 36);
                ctx.fillRect(12 + offset, 42 + i * 3, 8, 8);
                ctx.fillRect(20 + offset, 42 + i * 3, 8, 8);
            });
            // central eye
            ctx.fillStyle = '#fff';
            ctx.fillRect(26, 22, 12, 12);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(29, 25, 6, 6);
            ctx.fillStyle = '#000';
            ctx.fillRect(31, 27, 2, 2);
        });

        // BOSS: legacy_monolith - the final boss
        this.createTexture('boss_legacy_monolith', 64, 64, (ctx) => {
            // giant monolithic structure
            ctx.fillStyle = '#1c1c1c';
            ctx.fillRect(12, 4, 40, 56);
            // cracked surface
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(20, 4); ctx.lineTo(25, 30);
            ctx.moveTo(44, 4); ctx.lineTo(38, 25);
            ctx.moveTo(12, 40); ctx.lineTo(30, 45);
            ctx.stroke();
            // multiple glowing eyes at different levels
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(20, 12, 6, 4);
            ctx.fillRect(38, 12, 6, 4);
            ctx.fillRect(16, 28, 4, 4);
            ctx.fillRect(44, 28, 4, 4);
            ctx.fillRect(28, 20, 8, 4);
            // code symbols dripping down
            ctx.fillStyle = '#00ff00';
            ctx.font = '8px monospace';
            ctx.fillText('{', 14, 50);
            ctx.fillText('}', 46, 50);
            ctx.fillText(';;', 28, 55);
            ctx.fillText('!=', 20, 60);
            ctx.fillText('&&', 36, 60);
            // crown of deprecated APIs
            ctx.fillStyle = '#gold';
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(16, 2, 4, 4);
            ctx.fillRect(24, 0, 4, 4);
            ctx.fillRect(32, 2, 4, 4);
            ctx.fillRect(40, 0, 4, 4);
            ctx.fillRect(48, 2, 4, 4);
        });
    }

    generateNPCs() {
        // git_wizard - version control sage
        this.createTexture('npc_git_wizard', 32, 32, (ctx) => {
            // purple robe
            ctx.fillStyle = '#6b3fa0';
            ctx.fillRect(8, 14, 16, 16);
            ctx.fillRect(6, 18, 20, 10);
            // wizard hat
            ctx.fillStyle = '#4a2d7a';
            ctx.fillRect(10, 2, 12, 4);
            ctx.fillRect(12, 0, 8, 4);
            ctx.fillRect(14, -2, 4, 4);
            // face
            ctx.fillStyle = '#f4c67a';
            ctx.fillRect(10, 6, 12, 8);
            // beard
            ctx.fillStyle = '#cccccc';
            ctx.fillRect(10, 12, 12, 6);
            ctx.fillRect(12, 18, 8, 4);
            // eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 8, 2, 2);
            ctx.fillRect(18, 8, 2, 2);
            // git branch symbol on hat
            ctx.fillStyle = '#f05032';
            ctx.fillRect(14, 1, 2, 2);
            ctx.fillRect(16, 2, 2, 2);
        });

        // stack_overflow_oracle - knows all answers
        this.createTexture('npc_oracle', 32, 32, (ctx) => {
            // orange robe (stack overflow colors)
            ctx.fillStyle = '#f48024';
            ctx.fillRect(8, 12, 16, 18);
            // head
            ctx.fillStyle = '#f4c67a';
            ctx.fillRect(10, 4, 12, 10);
            // third eye (for seeing all code)
            ctx.fillStyle = '#00ccff';
            ctx.fillRect(14, 2, 4, 3);
            // regular eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 7, 2, 2);
            ctx.fillRect(18, 7, 2, 2);
            // book
            ctx.fillStyle = '#4a3000';
            ctx.fillRect(2, 18, 6, 8);
            ctx.fillStyle = '#fff';
            ctx.fillRect(3, 19, 4, 6);
        });

        // docker_whale - friendly whale NPC
        this.createTexture('npc_docker', 32, 32, (ctx) => {
            // whale body
            ctx.fillStyle = '#0db7ed';
            ctx.fillRect(4, 12, 24, 14);
            ctx.fillRect(8, 8, 18, 6);
            // containers on back
            ctx.fillStyle = '#066d9e';
            ctx.fillRect(8, 4, 5, 5);
            ctx.fillRect(14, 4, 5, 5);
            ctx.fillRect(20, 4, 5, 5);
            ctx.fillRect(11, 0, 5, 5);
            ctx.fillRect(17, 0, 5, 5);
            // eye
            ctx.fillStyle = '#fff';
            ctx.fillRect(6, 12, 4, 4);
            ctx.fillStyle = '#000';
            ctx.fillRect(7, 13, 2, 2);
            // tail
            ctx.fillRect(26, 14, 4, 2);
            ctx.fillRect(28, 12, 3, 6);
            // smile
            ctx.fillStyle = '#044a6e';
            ctx.fillRect(6, 19, 8, 2);
        });

        // linter - strict rule enforcer
        this.createTexture('npc_linter', 32, 32, (ctx) => {
            // robot-like body
            ctx.fillStyle = '#708090';
            ctx.fillRect(8, 12, 16, 16);
            // head - screen
            ctx.fillStyle = '#333';
            ctx.fillRect(8, 2, 16, 12);
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(10, 4, 12, 8);
            // checkmark on screen
            ctx.fillStyle = '#003300';
            ctx.fillRect(12, 7, 2, 4);
            ctx.fillRect(14, 9, 2, 2);
            ctx.fillRect(16, 7, 2, 2);
            ctx.fillRect(18, 5, 2, 2);
            // antenna
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(15, 0, 2, 3);
        });

        // shopkeeper - sells items
        this.createTexture('npc_shopkeeper', 32, 32, (ctx) => {
            // body with apron
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(8, 12, 16, 16);
            ctx.fillStyle = '#fff';
            ctx.fillRect(10, 16, 12, 12);
            // head
            ctx.fillStyle = '#f4c67a';
            ctx.fillRect(10, 4, 12, 10);
            // cap
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(8, 2, 16, 4);
            // eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 7, 2, 2);
            ctx.fillRect(18, 7, 2, 2);
            // mustache
            ctx.fillStyle = '#3d2817';
            ctx.fillRect(11, 10, 10, 2);
            // $ sign on apron
            ctx.fillStyle = '#00aa00';
            ctx.font = '8px monospace';
            ctx.fillText('$', 14, 26);
        });

        // quest giver - PM with clipboard
        this.createTexture('npc_pm', 32, 32, (ctx) => {
            // business casual
            ctx.fillStyle = '#2c5f7c';
            ctx.fillRect(8, 12, 16, 16);
            // head
            ctx.fillStyle = '#f4c67a';
            ctx.fillRect(10, 4, 12, 10);
            // neat hair
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(10, 2, 12, 4);
            // eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 7, 2, 2);
            ctx.fillRect(18, 7, 2, 2);
            // clipboard
            ctx.fillStyle = '#d4a574';
            ctx.fillRect(22, 14, 8, 10);
            ctx.fillStyle = '#fff';
            ctx.fillRect(23, 16, 6, 7);
            // lines on clipboard
            ctx.fillStyle = '#000';
            ctx.fillRect(24, 17, 4, 1);
            ctx.fillRect(24, 19, 4, 1);
            ctx.fillRect(24, 21, 3, 1);
        });
    }

    generateTiles() {
        // ground tiles - code-themed
        this.createTexture('tile_code_ground', 32, 32, (ctx) => {
            ctx.fillStyle = '#1e1e2e'; // dark code editor background
            ctx.fillRect(0, 0, 32, 32);
            // faint code lines
            ctx.fillStyle = '#2a2a3e';
            ctx.fillRect(2, 4, 20, 1);
            ctx.fillRect(4, 8, 16, 1);
            ctx.fillRect(2, 12, 24, 1);
            ctx.fillRect(6, 16, 18, 1);
            ctx.fillRect(2, 20, 22, 1);
            ctx.fillRect(4, 24, 14, 1);
            ctx.fillRect(2, 28, 26, 1);
        });

        // grass tile for repository town
        this.createTexture('tile_grass', 32, 32, (ctx) => {
            ctx.fillStyle = '#1a2e1a';
            ctx.fillRect(0, 0, 32, 32);
            // syntax-colored grass blades
            ctx.fillStyle = '#2d5a27';
            for (let i = 0; i < 8; i++) {
                const x = Math.floor(Math.random() * 28) + 2;
                const y = Math.floor(Math.random() * 28) + 2;
                ctx.fillRect(x, y, 2, 4);
            }
            // occasional semicolons in the grass (because the ground is code)
            ctx.fillStyle = '#3d7a37';
            ctx.font = '6px monospace';
            if (Math.random() > 0.7) ctx.fillText(';', 14, 18);
        });

        // path tile
        this.createTexture('tile_path', 32, 32, (ctx) => {
            ctx.fillStyle = '#3d3522';
            ctx.fillRect(0, 0, 32, 32);
            // subtle indentation guides
            ctx.fillStyle = '#4a4030';
            ctx.fillRect(0, 0, 2, 32);
            ctx.fillRect(8, 0, 1, 32);
            ctx.fillRect(16, 0, 1, 32);
        });

        // wall tile - bracket wall
        this.createTexture('tile_wall', 32, 32, (ctx) => {
            ctx.fillStyle = '#2a2a4a';
            ctx.fillRect(0, 0, 32, 32);
            // curly braces as decoration
            ctx.fillStyle = '#5a5a8a';
            ctx.font = '10px monospace';
            ctx.fillText('{', 4, 12);
            ctx.fillText('}', 20, 28);
            // border
            ctx.fillStyle = '#3a3a6a';
            ctx.fillRect(0, 0, 32, 2);
            ctx.fillRect(0, 30, 32, 2);
        });

        // tree tile - curly brace trees
        this.createTexture('tile_tree', 32, 32, (ctx) => {
            // trunk
            ctx.fillStyle = '#5c3a1e';
            ctx.fillRect(13, 18, 6, 14);
            // canopy made of brackets
            ctx.fillStyle = '#1a5c1a';
            ctx.fillRect(6, 4, 20, 16);
            ctx.fillRect(4, 6, 24, 12);
            // bracket decoration
            ctx.fillStyle = '#2d8a2d';
            ctx.font = '12px monospace';
            ctx.fillText('{', 8, 14);
            ctx.fillText('}', 18, 16);
        });

        // water tile - data stream
        this.createTexture('tile_water', 32, 32, (ctx) => {
            ctx.fillStyle = '#0a1a3a';
            ctx.fillRect(0, 0, 32, 32);
            // flowing data
            ctx.fillStyle = '#1a3a6a';
            for (let y = 0; y < 32; y += 6) {
                ctx.fillRect(0, y, 32, 2);
            }
            // binary data flowing
            ctx.fillStyle = '#2a5a9a';
            ctx.font = '6px monospace';
            ctx.fillText('01', 4, 10);
            ctx.fillText('10', 18, 22);
        });

        // building/house tile
        this.createTexture('tile_building', 32, 32, (ctx) => {
            ctx.fillStyle = '#4a4a6a';
            ctx.fillRect(2, 4, 28, 28);
            // roof
            ctx.fillStyle = '#3a3a5a';
            ctx.fillRect(0, 2, 32, 4);
            // window
            ctx.fillStyle = '#aaddff';
            ctx.fillRect(6, 10, 8, 8);
            ctx.fillRect(18, 10, 8, 8);
            // door
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(12, 20, 8, 12);
        });

        // forest ground - darker, more ominous
        this.createTexture('tile_forest_ground', 32, 32, (ctx) => {
            ctx.fillStyle = '#0d1a0d';
            ctx.fillRect(0, 0, 32, 32);
            // tangled import statements
            ctx.fillStyle = '#1a2e1a';
            ctx.font = '5px monospace';
            ctx.fillText('import', 2, 8);
            ctx.fillText('from', 4, 16);
            ctx.fillText('require', 2, 24);
        });

        // dungeon floor
        this.createTexture('tile_dungeon_floor', 32, 32, (ctx) => {
            ctx.fillStyle = '#1a0a1a';
            ctx.fillRect(0, 0, 32, 32);
            // cracked old code
            ctx.strokeStyle = '#2a1a2a';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, 16); ctx.lineTo(16, 14); ctx.lineTo(32, 18);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(10, 0); ctx.lineTo(12, 16); ctx.lineTo(8, 32);
            ctx.stroke();
        });

        // dungeon wall
        this.createTexture('tile_dungeon_wall', 32, 32, (ctx) => {
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, 32, 32);
            ctx.fillStyle = '#1a1a2a';
            ctx.fillRect(1, 1, 30, 30);
            // ancient code comments
            ctx.fillStyle = '#333';
            ctx.font = '5px monospace';
            ctx.fillText('//TODO', 2, 10);
            ctx.fillText('//HACK', 2, 20);
        });

        // portal/door
        this.createTexture('tile_portal', 32, 32, (ctx) => {
            // glowing portal effect
            ctx.fillStyle = '#1a0a3a';
            ctx.fillRect(4, 2, 24, 28);
            // swirling energy
            ctx.fillStyle = '#6a2aff';
            ctx.fillRect(8, 6, 16, 20);
            ctx.fillStyle = '#9a5aff';
            ctx.fillRect(10, 8, 12, 16);
            ctx.fillStyle = '#cc8aff';
            ctx.fillRect(12, 10, 8, 12);
            // git merge arrow pointing in
            ctx.fillStyle = '#fff';
            ctx.fillRect(14, 14, 4, 4);
        });

        // chest
        this.createTexture('tile_chest', 32, 32, (ctx) => {
            // wooden chest
            ctx.fillStyle = '#8b5e3c';
            ctx.fillRect(4, 10, 24, 18);
            ctx.fillStyle = '#6b3e1c';
            ctx.fillRect(4, 10, 24, 4);
            // metal bands
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(4, 14, 24, 2);
            ctx.fillRect(14, 10, 4, 18);
            // lock
            ctx.fillRect(14, 16, 4, 4);
        });

        // sign post
        this.createTexture('tile_sign', 32, 32, (ctx) => {
            // post
            ctx.fillStyle = '#6b3e1c';
            ctx.fillRect(14, 16, 4, 16);
            // sign board
            ctx.fillStyle = '#d4a574';
            ctx.fillRect(4, 4, 24, 14);
            ctx.fillStyle = '#8b5e3c';
            ctx.fillRect(4, 4, 24, 2);
            // text hint
            ctx.fillStyle = '#333';
            ctx.font = '6px monospace';
            ctx.fillText('>>>>', 8, 14);
        });
    }

    generateItems() {
        // health potion - coffee cup
        this.createTexture('item_coffee', 16, 16, (ctx) => {
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(3, 4, 10, 10);
            ctx.fillStyle = '#d2691e';
            ctx.fillRect(4, 5, 8, 8);
            // steam
            ctx.fillStyle = '#ccc';
            ctx.fillRect(6, 1, 2, 3);
            ctx.fillRect(9, 2, 2, 2);
            // handle
            ctx.fillRect(12, 6, 3, 4);
        });

        // energy drink - mana potion equivalent
        this.createTexture('item_energy', 16, 16, (ctx) => {
            ctx.fillStyle = '#00ccff';
            ctx.fillRect(4, 2, 8, 12);
            ctx.fillStyle = '#0099cc';
            ctx.fillRect(4, 2, 8, 3);
            // lightning bolt
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(7, 5, 2, 3);
            ctx.fillRect(6, 8, 2, 2);
            ctx.fillRect(8, 9, 2, 3);
        });

        // keyboard weapon
        this.createTexture('item_keyboard', 16, 16, (ctx) => {
            ctx.fillStyle = '#444';
            ctx.fillRect(1, 6, 14, 8);
            ctx.fillStyle = '#666';
            // keys
            for (let x = 2; x < 14; x += 3) {
                for (let y = 7; y < 13; y += 3) {
                    ctx.fillRect(x, y, 2, 2);
                }
            }
        });

        // rubber duck - debug companion
        this.createTexture('item_duck', 16, 16, (ctx) => {
            ctx.fillStyle = '#ffdd00';
            ctx.fillRect(4, 4, 8, 8);
            ctx.fillRect(6, 2, 6, 4);
            // beak
            ctx.fillStyle = '#ff8800';
            ctx.fillRect(11, 4, 3, 2);
            // eye
            ctx.fillStyle = '#000';
            ctx.fillRect(8, 4, 2, 2);
        });

        // stack trace scroll
        this.createTexture('item_scroll', 16, 16, (ctx) => {
            ctx.fillStyle = '#f5e6c8';
            ctx.fillRect(3, 2, 10, 12);
            ctx.fillStyle = '#d4a574';
            ctx.fillRect(3, 2, 10, 2);
            ctx.fillRect(3, 12, 10, 2);
            // text lines
            ctx.fillStyle = '#333';
            ctx.fillRect(5, 5, 6, 1);
            ctx.fillRect(5, 7, 5, 1);
            ctx.fillRect(5, 9, 7, 1);
        });

        // shield - firewall
        this.createTexture('item_firewall', 16, 16, (ctx) => {
            ctx.fillStyle = '#ff4400';
            ctx.fillRect(3, 2, 10, 12);
            ctx.fillStyle = '#ff8800';
            ctx.fillRect(5, 4, 6, 8);
            // flame shapes
            ctx.fillStyle = '#ffcc00';
            ctx.fillRect(6, 5, 4, 5);
            ctx.fillRect(7, 3, 2, 3);
        });

        // key item
        this.createTexture('item_key', 16, 16, (ctx) => {
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(2, 6, 8, 4);
            ctx.fillRect(8, 4, 4, 8);
            ctx.fillRect(10, 6, 4, 4);
            // teeth
            ctx.fillRect(12, 8, 2, 4);
            ctx.fillRect(14, 7, 1, 3);
        });
    }

    generateEffects() {
        // attack slash effect
        this.createTexture('fx_slash', 32, 32, (ctx) => {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(4, 4);
            ctx.lineTo(28, 28);
            ctx.stroke();
            ctx.strokeStyle = '#ffff00';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(6, 2);
            ctx.lineTo(30, 26);
            ctx.stroke();
        });

        // heal effect
        this.createTexture('fx_heal', 32, 32, (ctx) => {
            ctx.fillStyle = '#00ff88';
            ctx.fillRect(12, 4, 8, 24);
            ctx.fillRect(4, 12, 24, 8);
        });

        // damage flash
        this.createTexture('fx_damage', 32, 32, (ctx) => {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(0, 0, 32, 32);
            ctx.globalAlpha = 0.5;
        });

        // level up particles
        this.createTexture('fx_levelup', 16, 16, (ctx) => {
            ctx.fillStyle = '#ffdd00';
            // star shape
            ctx.fillRect(6, 0, 4, 4);
            ctx.fillRect(0, 6, 4, 4);
            ctx.fillRect(12, 6, 4, 4);
            ctx.fillRect(6, 12, 4, 4);
            ctx.fillRect(4, 4, 8, 8);
        });
    }

    generateUI() {
        // cursor/selection indicator
        this.createTexture('ui_cursor', 16, 16, (ctx) => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 4, 8, 2);
            ctx.fillRect(4, 0, 2, 4);
            ctx.fillRect(4, 6, 2, 4);
            // arrow shape
            ctx.fillRect(6, 2, 2, 2);
            ctx.fillRect(6, 6, 2, 2);
            ctx.fillRect(8, 3, 2, 4);
        });

        // button background
        this.createTexture('ui_button', 120, 32, (ctx) => {
            ctx.fillStyle = '#3a3a5a';
            ctx.fillRect(0, 0, 120, 32);
            ctx.fillStyle = '#5a5a8a';
            ctx.fillRect(2, 2, 116, 28);
            ctx.fillStyle = '#4a4a7a';
            ctx.fillRect(2, 16, 116, 14);
        });

        // health bar backgrounds
        this.createTexture('ui_bar_bg', 100, 12, (ctx) => {
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(0, 0, 100, 12);
            ctx.fillStyle = '#333';
            ctx.fillRect(1, 1, 98, 10);
        });

        this.createTexture('ui_bar_hp', 100, 12, (ctx) => {
            ctx.fillStyle = '#00cc00';
            ctx.fillRect(0, 0, 100, 12);
        });

        this.createTexture('ui_bar_xp', 100, 12, (ctx) => {
            ctx.fillStyle = '#6666ff';
            ctx.fillRect(0, 0, 100, 12);
        });
    }
}
