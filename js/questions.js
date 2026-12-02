// English riddle chains.
//
// Every daily challenge is ONE chain of exactly 10 linked riddles. The answer
// to riddle N is the clue for riddle N+1: a clue contains the {{PREV}}
// placeholder, which game.js fills with the player's just-solved answer.
// Riddle 1 of a chain stands alone; riddles 2-10 each depend on the answer
// before them, and riddle 10's clue builds on riddle 9's answer. Difficulty
// and points still climb from riddle 1 to riddle 10.
// js/riddle-selector.js picks which chain a player gets each day.
//
// Fields per riddle:
//   id            stable unique identifier ("<chain>-NN")
//   tier          1-10, position in the chain (drives difficulty/points)
//   difficulty    display label for the difficulty tag
//   clue          riddle text; riddles 2-10 contain {{PREV}}
//   answerHashes  SHA-256 hashes of every accepted normalized answer
//   answer        canonical answer in plaintext (used for {{PREV}}, hints, reveal)
//   hint1/hint2   the two non-reveal hint stages
//   explanation   solution explanation
//   theme         the answer word, collected into the day's "Clue Trail"
//   points        awarded on a correct answer
const RIDDLE_CHAINS = {
    clock: [
        {
            id: "clock-01", tier: 1, difficulty: "EASY",
            clue: "I have a face and two hands, but no arms or legs. What am I?",
            answerHashes: ["d8198efa3604d164853468608c55efa148bc56e3564d5a30232bf98b8ab43aeb","f583a793a95fd25c63584df768a1b9e275f0d978293ffd93587c446b867ca31b"],
            answer: "clock",
            hint1: "You check me to stay on time.",
            hint2: "My hands point at numbers, not at things.",
            explanation: "A clock has a \"face\" and \"hands\", just named after body parts.",
            theme: "clock", points: 100
        },
        {
            id: "clock-02", tier: 2, difficulty: "EASY",
            clue: "{{PREV}} was your last answer. It measures something that waits for no one, can be spent but never saved, and flies when you're having fun. What is it?",
            answerHashes: ["336074805fc853987abe6f7fe3ad97a6a6f3077a16391fec744f671a015fbd7e"],
            answer: "time",
            hint1: "It's what a clock tells you.",
            hint2: "Four letters; you can \"waste\" it or \"kill\" it.",
            explanation: "A clock measures TIME.",
            theme: "time", points: 200
        },
        {
            id: "clock-03", tier: 3, difficulty: "MEDIUM",
            clue: "Rearrange the letters of {{PREV}} to spell a single entry on a shopping list.",
            answerHashes: ["4a33eacd5fa65f2b2e2871cd131286b53c415b131666d71173bb6e3fe59361b3"],
            answer: "item",
            hint1: "Same four letters, new order.",
            hint2: "It starts with I.",
            explanation: "TIME rearranged is ITEM.",
            theme: "item", points: 350
        },
        {
            id: "clock-04", tier: 4, difficulty: "MEDIUM",
            clue: "Change the first letter of {{PREV}} to S. You get the part of a flower that holds it up.",
            answerHashes: ["919a11f948095f31d9220d1d6f1e4fda01b2826094c6d3c711cc8c6c696c34e0"],
            answer: "stem",
            hint1: "Swap I for S: _TEM.",
            hint2: "Flowers grow on it.",
            explanation: "ITEM with an S in front of TEM gives STEM.",
            theme: "stem", points: 500
        },
        {
            id: "clock-05", tier: 5, difficulty: "CHALLENGING",
            clue: "Add one letter to {{PREV}} to get the back end of a ship.",
            answerHashes: ["242870a148442709821ee4748e29d5c7bed9626e8cb4fd5a1c39d4bd42c42237"],
            answer: "stern",
            hint1: "It goes at the very end of the word.",
            hint2: "Opposite of the bow.",
            explanation: "STEM + R becomes STERN.",
            theme: "stern", points: 700
        },
        {
            id: "clock-06", tier: 6, difficulty: "CHALLENGING",
            clue: "{{PREV}} is the back of a ship. What is the front called? (Hint: it's also a ribbon tied on a gift.)",
            answerHashes: ["c177affdff64002e306226176d2b8da5b15b14ef87bb52c6ab58d7ad2bd80848","9602276cbd1d7c69c361a74715616c130cf24b5f83832f915c9a6e9e8a87f35d"],
            answer: "bow",
            hint1: "Three letters.",
            hint2: "It rhymes with 'low' and 'go'.",
            explanation: "The front of a ship is the BOW (or prow).",
            theme: "bow", points: 1000
        },
        {
            id: "clock-07", tier: 7, difficulty: "HARD",
            clue: "What flies from a {{PREV}}, strikes its target, and is also a symbol on a road sign?",
            answerHashes: ["864ea39fe7e2b27155a29e46fb9458d05e2ccade4151d02b7c851b10257eda7a"],
            answer: "arrow",
            hint1: "Think archery.",
            hint2: "Five letters, starts with A.",
            explanation: "You shoot an ARROW from a bow.",
            theme: "arrow", points: 1400
        },
        {
            id: "clock-08", tier: 8, difficulty: "HARD",
            clue: "Add one letter to the front of {{PREV}} to describe a thin hallway or a close escape.",
            answerHashes: ["5eda958e9ddee7721fb71e7a7618c64dbf20cc77b06ba4e4d2269d6c3e50655b"],
            answer: "narrow",
            hint1: "A letter at the very start.",
            hint2: "Opposite of wide.",
            explanation: "ARROW with an N in front becomes NARROW.",
            theme: "narrow", points: 1900
        },
        {
            id: "clock-09", tier: 9, difficulty: "VERY HARD",
            clue: "Give the opposite of {{PREV}}.",
            answerHashes: ["0abaa40b10436a8fbba40ad39a0ba58da06f7aa0fd12a488f1ee358ed04fb942","9331f09c96d5e52ecbef1725cf9491b57258666146f92e2abc8a36137f73080e"],
            answer: "wide",
            hint1: "Four letters.",
            hint2: "A road can be this.",
            explanation: "The opposite of NARROW is WIDE.",
            theme: "wide", points: 2500
        },
        {
            id: "clock-10", tier: 10, difficulty: "FINAL",
            clue: "Change one letter of {{PREV}} to get what the moon pulls in and out twice a day.",
            answerHashes: ["8a28929ac7f9a17e97a421ac2cd63ac73568ebe87bc0cee641a193d91c761577","0e714fd92f7538e3531b61c0eeb7f9c70e44475be7557df873b13df3af34225f"],
            answer: "tide",
            hint1: "Change the first letter.",
            hint2: "It happens at the beach.",
            explanation: "WIDE with W swapped for T is TIDE.",
            theme: "tide", points: 4000
        }
    ],
    spider: [
        {
            id: "spider-01", tier: 1, difficulty: "EASY",
            clue: "How many legs does a spider have?",
            answerHashes: ["2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3","c195d2d8756234367242ba7616c5c60369bc25ced2dcb5b92808d31b58ef217a"],
            answer: "8",
            hint1: "More than an insect has.",
            hint2: "Same as an octopus's arms.",
            explanation: "Spiders have eight legs.",
            theme: "8", points: 100
        },
        {
            id: "spider-02", tier: 2, difficulty: "EASY",
            clue: "A chessboard is {{PREV}} squares wide and {{PREV}} squares long. How many squares in total?",
            answerHashes: ["a68b412c4282555f15546cf6e1fc42893b7e07f271557ceb021821098dd66c1b","bf9d197ad7d4b10e1255c39ad28f2de4dd7b2fea453e8dd05213bb24b6b36836","ed7e9e7b257f90dd58aa094f2272443e97e19b8c83b11902bfde677b3e1320fe"],
            answer: "64",
            hint1: "Multiply the number by itself.",
            hint2: "8 × 8.",
            explanation: "8 × 8 = 64.",
            theme: "64", points: 200
        },
        {
            id: "spider-03", tier: 3, difficulty: "MEDIUM",
            clue: "What is the cube root of {{PREV}}?",
            answerHashes: ["4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a","04efaf080f5a3e74e1c29d1ca6a48569382cbbcd324e8d59d2b83ef21c039f00"],
            answer: "4",
            hint1: "What number multiplied by itself three times gives 64?",
            hint2: "It's less than 5 and more than 3.",
            explanation: "4 × 4 × 4 = 64.",
            theme: "4", points: 350
        },
        {
            id: "spider-04", tier: 4, difficulty: "MEDIUM",
            clue: "There are {{PREV}} of them in a year. Which one comes right after autumn?",
            answerHashes: ["30c5461fc27b84f1f1ad0a83162a26882b22d11cdfa45978dd21c810056e8d0e"],
            answer: "winter",
            hint1: "The count is the number of seasons.",
            hint2: "It's the coldest.",
            explanation: "There are 4 seasons, and winter follows autumn.",
            theme: "winter", points: 500
        },
        {
            id: "spider-05", tier: 5, difficulty: "CHALLENGING",
            clue: "What soft white blanket falls in {{PREV}} and melts in spring?",
            answerHashes: ["a746222f09d85605c52d4e636788d6ffdc274698b98b8c5f3244c06958683a69"],
            answer: "snow",
            hint1: "Think of what you build in a cold garden.",
            hint2: "Four letters.",
            explanation: "Snow falls in winter.",
            theme: "snow", points: 700
        },
        {
            id: "spider-06", tier: 6, difficulty: "CHALLENGING",
            clue: "Roll {{PREV}} into three balls, stack them up, add a carrot nose. What have you built?",
            answerHashes: ["4ac134964872c4b0e2027c2be20aa440fa4e699ba9c5b9f1929bdab52824e424","de0380c2de45430eb652fd249eec56626cf8c41f5c7a5b2f0c4400c42d60f870"],
            answer: "snowman",
            hint1: "It has coal for eyes.",
            hint2: "It's a compound of the last answer.",
            explanation: "Stack snow and you have a SNOWMAN.",
            theme: "snowman", points: 1000
        },
        {
            id: "spider-07", tier: 7, difficulty: "HARD",
            clue: "A {{PREV}} fears me. I rise in the east, set in the west, and turn ice to water. What am I?",
            answerHashes: ["27756f050e14a1cb1c1ee867f0eace9ea4d9fcb81b8bee089469f1ebd5fd7b17","f99f996daf45ff7005d515a01538d792c7449aa121b7469b8f52d426f3185613"],
            answer: "sun",
            hint1: "I'm the nearest star.",
            hint2: "Three letters.",
            explanation: "The sun melts a snowman.",
            theme: "sun", points: 1400
        },
        {
            id: "spider-08", tier: 8, difficulty: "HARD",
            clue: "Add three letters to {{PREV}} to get the first day of the week.",
            answerHashes: ["b6ac44e3f415a3a8475647092d3ea45fda2c4480219b7a660cb67a32dcf0882d"],
            answer: "sunday",
            hint1: "The three letters are a word on their own.",
            hint2: "Add 'day'.",
            explanation: "SUN + DAY = SUNDAY.",
            theme: "sunday", points: 1900
        },
        {
            id: "spider-09", tier: 9, difficulty: "VERY HARD",
            clue: "After {{PREV}} comes the day named after the moon. What day is it?",
            answerHashes: ["d618fb157a4b382e92fcd4a830c5fa8adef45a809543c524f7904e38f867dac8"],
            answer: "monday",
            hint1: "The start of the working week.",
            hint2: "Six letters.",
            explanation: "Monday follows Sunday and is named for the Moon.",
            theme: "monday", points: 2500
        },
        {
            id: "spider-10", tier: 10, difficulty: "FINAL",
            clue: "Count the letters in {{PREV}} and multiply by the number of legs on a spider (your very first answer). What do you get?",
            answerHashes: ["98010bd9270f9b100b6214a21754fd33bdc8d41b2bc9f9dd16ff54d3c34ffd71","2b8de4d500ddf4efa6aede01cc89479fae7b82abd3fe494dbb4a0f00b93ceb49","cf8470decf2d1297d26e5c752594bb2044d2ed87accbbcf7a975c7f27555ccd0"],
            answer: "48",
            hint1: "MONDAY has 6 letters.",
            hint2: "6 × 8.",
            explanation: "6 letters × 8 legs = 48.",
            theme: "48", points: 4000
        }
    ],
    towel: [
        {
            id: "towel-01", tier: 1, difficulty: "EASY",
            clue: "What gets wetter the more it dries?",
            answerHashes: ["10ca50a8a7148afd6d2a563e8ef8e05cfedd17fc97a6a5327cf9e5300b933e4b","b99f2a4d3849ceacf7835615378904b9cdcad6510f2c1349c296e6f6bc2ead72"],
            answer: "towel",
            hint1: "You use me after a shower.",
            hint2: "I hang in the bathroom.",
            explanation: "A towel gets wetter as it dries you.",
            theme: "towel", points: 100
        },
        {
            id: "towel-02", tier: 2, difficulty: "EASY",
            clue: "Change one letter of {{PREV}} to get a tall structure on a castle.",
            answerHashes: ["ad2015263f339bff96818238148b790bd02be561472f4ea7db44498caa0b6558"],
            answer: "tower",
            hint1: "Change the last letter.",
            hint2: "Rapunzel was stuck in one.",
            explanation: "TOWEL with L swapped for R is TOWER.",
            theme: "tower", points: 200
        },
        {
            id: "towel-03", tier: 3, difficulty: "MEDIUM",
            clue: "Swap the first letter of {{PREV}} for P to get what a battery supplies.",
            answerHashes: ["07d715edb696fb5f628f7298e5d7217ed4d2bdfc5347a1c55fee30832267f21d"],
            answer: "power",
            hint1: "P + OWER.",
            hint2: "Electricity is a form of it.",
            explanation: "TOWER becomes POWER.",
            theme: "power", points: 350
        },
        {
            id: "towel-04", tier: 4, difficulty: "MEDIUM",
            clue: "The unit of {{PREV}} is named after a Scottish engineer, James. What is the unit?",
            answerHashes: ["13fb2af44882e8093c469e13bd2ea3eb91f6c56560e0039ed7961555cdc46dab","9d9d9fccdc11cc8c1722a7eb372dbbf080e413e1c478b5a7b6aad59c4edc162a"],
            answer: "watt",
            hint1: "A light bulb is rated in it.",
            hint2: "Four letters.",
            explanation: "Power is measured in watts, after James Watt.",
            theme: "watt", points: 500
        },
        {
            id: "towel-05", tier: 5, difficulty: "CHALLENGING",
            clue: "Insert one letter into {{PREV}} to make the liquid that falls as rain.",
            answerHashes: ["0f4168490e38b8447e11ba4bd656aa11b925bd22af30bac464bc153fdb608501"],
            answer: "water",
            hint1: "Add an E.",
            hint2: "You're drinking it.",
            explanation: "WATT with an E added becomes WATER.",
            theme: "water", points: 700
        },
        {
            id: "towel-06", tier: 6, difficulty: "CHALLENGING",
            clue: "{{PREV}}, when it freezes, becomes what?",
            answerHashes: ["4cb0b250c6250d528f3e61d07d970892168db68bbff1ea5be4a851eda411adfb"],
            answer: "ice",
            hint1: "Three letters.",
            hint2: "It floats in your drink.",
            explanation: "Frozen water is ice.",
            theme: "ice", points: 1000
        },
        {
            id: "towel-07", tier: 7, difficulty: "HARD",
            clue: "Add two letters to the front of {{PREV}} to get what something costs.",
            answerHashes: ["683b531f41ec88a2f345b727afe59757b73162a340a65c86bba62866f8fe556c"],
            answer: "price",
            hint1: "PR + ICE.",
            hint2: "It's on the tag.",
            explanation: "ICE with PR in front is PRICE.",
            theme: "price", points: 1400
        },
        {
            id: "towel-08", tier: 8, difficulty: "HARD",
            clue: "Change one letter of {{PREV}} to get what a winner receives.",
            answerHashes: ["72a7a4f82e487ef3a4dd7287aa472ffacc126e4fb72ee4d307f913589873e7b9"],
            answer: "prize",
            hint1: "Swap the C.",
            hint2: "A trophy is one.",
            explanation: "PRICE with C swapped for Z is PRIZE.",
            theme: "prize", points: 1900
        },
        {
            id: "towel-09", tier: 9, difficulty: "VERY HARD",
            clue: "Winners get a round disc of gold, silver or bronze hung around the neck as a {{PREV}}. What is it?",
            answerHashes: ["b23a57f108a6a63099a6e412ea7d5b4d741ed3ae577c8287cd987908a6f590c0"],
            answer: "medal",
            hint1: "Olympians wear it.",
            hint2: "Five letters.",
            explanation: "A medal is a typical prize.",
            theme: "medal", points: 2500
        },
        {
            id: "towel-10", tier: 10, difficulty: "FINAL",
            clue: "Change one letter of {{PREV}} to get the hard shiny material that gold, silver and bronze are all examples of.",
            answerHashes: ["03ecab669ba200ba17f994677e88894400fd627e6f70439247ce0cbda8ca9a20"],
            answer: "metal",
            hint1: "Swap the D.",
            hint2: "Iron is another one.",
            explanation: "MEDAL with D swapped for T is METAL.",
            theme: "metal", points: 4000
        }
    ]
};

const CHAIN_NAMES = Object.keys(RIDDLE_CHAINS);
