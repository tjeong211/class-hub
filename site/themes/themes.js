/* Loaded by index.html before js/app.js. Plain JavaScript data: keep the commas and quotes.
   Rules for what may go here are in CLAUDE.md (no quiz links, no answer keys / Teacher files, no student info). */

/* THEMES — one per month, chosen from the student's own date (US school calendar).
   Only the colours, the header drawing, the small corner doodles and the month's name change. The layout never changes.
   colors: c1 c2 c3 c4 c5 c6 — c1 is the deep main colour, c3–c6 are pastels. Text colours are made from them
           automatically so every word stays easy to read (if c1 is light, buttons use a darker version of it).
   Calendar picture: calendars/cal-jan.png … cal-dec.png is shown in the middle of the header for each month (missing file = empty spot).
   scene:   3 sticker files for the header — [big, small, small].
   divider: 1 sticker file shown in the middle of the section dividers.
   doodles: 2 sticker files for the corners — [1] Learning Goal card + Lesson materials title, [2] Coming Up card + footer.
            Files live in the doodles/ folder. A missing or misspelled file simply leaves that spot empty.
   All stickers in doodles/ (any of them can be used in any month):
     jan-beanie.png  jan-cocoa.png  jan-snowflake.png  jan-snowman.png  jan-sweater.png
     feb-bouquet.png  feb-candy-heart.png  feb-envelope.png  feb-heart.png  feb-teddy-bear.png
     mar-pot-of-gold.png  mar-rainbow.png  mar-shamrock.png  mar-tulips.png
     apr-bird.png  apr-cloud.png  apr-rain-boot.png  apr-tulips.png  apr-umbrella.png
     may-butterfly.png  may-flowers.png  may-ladybug.png  may-tulip.png  may-watering-can.png
     jun-beach-ball.png  jun-sandcastle.png  jun-starfish.png  jun-sun.png  jun-sunglasses.png
     jul-fireworks-2.png  jul-fireworks.png  jul-flag.png  jul-grill.png  jul-popsicle.png
     aug-apple.png  aug-backpack.png  aug-books.png  aug-globe.png  aug-pencil.png
     sep-apple.png  sep-books.png  sep-coffee-cup.png  sep-notebook.png  sep-pencil.png
     oct-bat.png  oct-ghost.png  oct-leaf.png  oct-maple-leaf.png  oct-pumpkin.png  oct-witch-hat.png
     nov-acorns.png  nov-corn.png  nov-cornucopia.png  nov-leaf.png
     dec-candy-cane.png  dec-gift.png  dec-gingerbread.png  dec-ornament.png  dec-snowflake.png  dec-tree.png
*/
const THEMES = {
 1: {name:{en:'Fresh Start',        es:'Un nuevo comienzo'},    colors:['#1F4E8C','#3E7BC0','#A9C8EE','#5BB3C9','#8ACFD9','#DCECF2'], scene:['jan-snowman.png','jan-snowflake.png','jan-cocoa.png'], divider:'jan-snowflake.png', doodles:['jan-beanie.png','jan-sweater.png']},
 2: {name:{en:'Kindness & Courage', es:'Bondad y valentía'},    colors:['#D94F64','#EB7C8E','#F7B8C2','#F6A49A','#F7CDD0','#FBE1E2'], scene:['feb-teddy-bear.png','feb-heart.png','feb-envelope.png'], divider:'feb-heart.png', doodles:['feb-bouquet.png','feb-candy-heart.png']},
 3: {name:{en:'Spring Sprouts',     es:'Brotes de primavera'},  colors:['#3F6B35','#6B9A48','#A7C27F','#B9D18A','#D2E2AE','#E8EFD3'], scene:['mar-rainbow.png','mar-shamrock.png','mar-pot-of-gold.png'], divider:'mar-shamrock.png', doodles:['mar-tulips.png','mar-shamrock.png']},
 4: {name:{en:'Rain & Bloom',       es:'Lluvia y flores'},      colors:['#6E4BA6','#9A7FCB','#C5B2E3','#C9B6E3','#DCCDEE','#EEE7F5'], scene:['apr-umbrella.png','apr-cloud.png','apr-bird.png'], divider:'apr-cloud.png', doodles:['apr-rain-boot.png','apr-tulips.png']},
 5: {name:{en:'Thank You',          es:'Gracias'},              colors:['#F2B21B','#F7C744','#F9D978','#FAE08F','#FBE8AE','#FCF0CD'], scene:['may-watering-can.png','may-flowers.png','may-butterfly.png'], divider:'may-butterfly.png', doodles:['may-ladybug.png','may-tulip.png']},
 6: {name:{en:'Hello Summer',       es:'Hola, verano'},         colors:['#1F7EA6','#4AA3C8','#8BCBE0','#8AD8DB','#B5E5E7','#E2F2F3'], scene:['jun-sun.png','jun-sunglasses.png','jun-beach-ball.png'], divider:'jun-starfish.png', doodles:['jun-sandcastle.png','jun-starfish.png']},
 7: {name:{en:'Summer Fun',         es:'Diversión de verano'},  colors:['#E8701F','#F08A3C','#F6AD72','#F5B57D','#F8CBA0','#FBE0C6'], scene:['jul-flag.png','jul-fireworks.png','jul-popsicle.png'], divider:'jul-fireworks.png', doodles:['jul-grill.png','jul-fireworks-2.png']},
 8: {name:{en:'Back to School',     es:'Regreso a clases'},     colors:['#EF6A55','#F38672','#F6A48E','#F8B1A0','#FAC8B8','#FCDCCF'], scene:['aug-backpack.png','aug-books.png','aug-apple.png'], divider:'aug-pencil.png', doodles:['aug-globe.png','aug-pencil.png']},
 9: {name:{en:'Harvest Moon',       es:'Luna de cosecha'},      colors:['#6B3E1D','#9A6236','#C9A07A','#D9BC9A','#E7D3BC','#F2E6D7'], scene:['sep-notebook.png','sep-apple.png','sep-coffee-cup.png'], divider:'sep-apple.png', doodles:['sep-books.png','sep-pencil.png']},
 10:{name:{en:'Pumpkin Patch',      es:'Campo de calabazas'},   colors:['#E58A1F','#EFA338','#F3BD5C','#F1CE85','#F6DDA8','#FAEACB'], scene:['oct-pumpkin.png','oct-ghost.png','oct-bat.png'], divider:'oct-pumpkin.png', doodles:['oct-witch-hat.png','oct-maple-leaf.png']},
 11:{name:{en:'Gratitude',          es:'Gratitud'},             colors:['#6E625A','#958A80','#BBB2A8','#C9B9A0','#DDD2C1','#ECE6DC'], scene:['nov-cornucopia.png','nov-acorns.png','nov-corn.png'], divider:'nov-acorns.png', doodles:['nov-leaf.png','oct-leaf.png']},
 12:{name:{en:'Winter Lights',      es:'Luces de invierno'},    colors:['#B5242C','#D2383A','#E8706B','#5E8F54','#A3C29A','#DDE8D6'], scene:['dec-gingerbread.png','dec-snowflake.png','dec-gift.png'], divider:'dec-snowflake.png', doodles:['jan-cocoa.png','dec-ornament.png']}
};
