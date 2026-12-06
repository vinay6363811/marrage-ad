// Default romantic memories data and couple profile with personalized 3D avatar settings

export const initialCoupleProfile = {
  manName: "Manjunath Gouda",
  womanName: "Kavya",
  anniversaryDate: "Feb 08",
  welcomeQuote: "Every love story is beautiful, but ours is my favourite ❤️",
  uploadedPhotoUrl: "/couple_photo.jpg",
  photoPermissionGranted: true,
  // 3D Personalized Avatar Customization Parameters matched to turnaround reference sheet
  avatars: {
    man: {
      skinTone: "#ab7654",      // Warm medium-brown South Asian complexion
      hairColor: "#141418",     // Jet black natural hair
      hairStyle: "neat-parted", // Thick textured swept top, tapered sides
      hasBeard: true,           // Short groomed full beard & connected mustache
      beardColor: "#141418",
      suitColor: "#eaecee",     // Crisp off-white woven cotton full-sleeve shirt
      lapelColor: "#eaecee",
      shirtColor: "#eaecee",    // Crisp off-white cotton formal shirt & spread collar
      trouserColor: "#ecebe7",  // Traditional white cotton veshti / dhoti
      tieColor: "#c47e2f",      // Warm burnt copper-gold double kasavu border accent
      height: 1.80,
      weightKg: 74,
      build: "natural"
    },
    woman: {
      skinTone: "#b8825d",      // Warm golden-wheat complexion
      hairColor: "#141418",     // Deep jet-black center-parted hair with long ornate braid
      hairStyle: "long-braid",  // Side temple braids, gold matti chains & floral braid medallions
      dressColor: "#68131d",    // Rich deep crimson-maroon silk saree & blouse
      dressAccent: "#c89a48",   // Antique gold woven zari border
      jewelryColor: "#dab054",  // Ornate gold temple haram necklace, jhumkas, matti & bangles
      height: 1.62,
      weightKg: 50,
      build: "slender"
    }
  },
  loveLetter: {
    title: "To My Forever and Always,",
    date: "A Love Letter From My Heart",
    paragraphs: [
      "My dearest,",
      "Looking at our 'Save the Date' photograph and standing together in this home filled with our memories, my heart is overflowing with gratitude. Every single day with you is a gift I cherish more than words can say.",
      "From the laughter we share to the quiet moments when just holding your hand is enough, you have brought so much light, peace, and warmth into my world. In your eyes, I see my home; in your smile, I find my happiness.",
      "As we walk together through every room of this house and every chapter of our lives, I promise to love you, honor you, and choose you every single sunrise.",
      "Forever and always yours,",
      "With all my love ❤️"
    ]
  }
};

export const defaultMemories = [
  // --- LIVING ROOM MEMORIES ---
  {
    id: "lr-save-date",
    roomId: "living-room",
    frameId: "LR_FRAME_1",
    title: "Our 'Save the Date' ❤️",
    subtitle: "The moment our countdown to forever began",
    date: "A Day to Remember",
    category: "Milestone",
    description: "Surrounded by lush greenery and the glowing neon 'Save the Date' sign. Dressed in wine burgundy and sage green, looking into each other's eyes and knowing that forever was about to begin.",
    imageUrl: "/couple_photo.jpg",
    color: "#4a1525",
    songName: "A Thousand Years"
  },
  {
    id: "lr-1",
    roomId: "living-room",
    frameId: "LR_FRAME_2",
    title: "Our First Meeting",
    subtitle: "The day my favourite story began",
    date: "September 12, 2021",
    category: "Milestone",
    description: "We bumped into each other on a breezy autumn afternoon. You smiled, our eyes locked, and we ended up talking for hours until the cafe closed.",
    imageUrl: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=2160&q=92",
    color: "#ff758c",
    songName: "Can't Help Falling in Love"
  },
  {
    id: "lr-2",
    roomId: "living-room",
    frameId: "LR_FRAME_3",
    title: "First Road Trip & Ocean Sunset",
    subtitle: "Salt in the air, love in our hearts",
    date: "April 08, 2022",
    category: "Travel",
    description: "Driving down Highway 1 with the windows down, singing along to our favorite songs. We stopped on the cliffside right as the sun turned the ocean into melted gold.",
    imageUrl: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=2160&q=92",
    color: "#f59e0b",
    songName: "Yellow"
  },
  {
    id: "lr-4",
    roomId: "living-room",
    frameId: "LR_FRAME_4",
    title: "Under the Cherry Blossoms",
    subtitle: "The day you said 'Yes' 💍",
    date: "May 02, 2023",
    category: "Milestone",
    description: "The botanical gardens were raining soft pink petals. I dropped to one knee, hands shaking with joyful nervousness. Before I could even finish asking, you were in tears and nodded yes.",
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=2160&q=92",
    color: "#f43f5e",
    songName: "Perfect - Ed Sheeran"
  },

  // --- BEDROOM MEMORIES ---
  {
    id: "br-1",
    roomId: "bedroom",
    frameId: "BR_FRAME_1",
    title: "Lazy Sunday Mornings",
    subtitle: "Pancakes, coffee & no alarm clocks",
    date: "Every Weekend",
    category: "Home",
    description: "Our cozy weekend ritual: hot filter coffee, warm pancakes, and laughing over silly comedy movies all morning.",
    imageUrl: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=2160&q=92",
    color: "#fb7185",
    songName: "Sunday Morning"
  },
  {
    id: "br-2",
    roomId: "bedroom",
    frameId: "BR_FRAME_2",
    title: "Stargazing on the Car Hood",
    subtitle: "Counting constellations and dreams",
    date: "August 14, 2022",
    category: "Romance",
    description: "During the meteor shower, we drove away from city lights into the quiet hills with warm quilts. We counted 23 shooting stars and made wishes on all of them.",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2160&q=92",
    color: "#6366f1",
    songName: "Rewrite the Stars"
  },
  {
    id: "br-3",
    roomId: "bedroom",
    frameId: "BR_FRAME_3",
    title: "Our Secret Whispers",
    subtitle: "Heartfelt talks late into the night",
    date: "November 20, 2023",
    category: "Intimate",
    description: "Talking in the dark about our childhoods, our deepest hopes, and our future. The feeling of absolute safety and acceptance that only you give me.",
    imageUrl: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=2160&q=92",
    color: "#dfb76c",
    songName: "Make You Feel My Love"
  },

  // --- MEMORY GALLERY MEMORIES ---
  {
    id: "mg-save-date-full",
    roomId: "gallery",
    frameId: "MG_FRAME_1",
    title: "Save The Date: The Beginning of Us",
    subtitle: "Our hearts officially entwined",
    date: "Special Milestone",
    category: "Engagement",
    description: "A portrait captured with love. Two souls ready to embark on a lifetime of shared dreams, laughter, and unbreakable support.",
    imageUrl: "/couple_photo.jpg",
    color: "#4a1525",
    songName: "Until I Found You"
  },
  {
    id: "mg-2",
    roomId: "gallery",
    frameId: "MG_FRAME_2",
    title: "Dancing in the Monsoon Rain",
    subtitle: "Soaked clothes and wild laughter",
    date: "July 15, 2022",
    category: "Fun",
    description: "A sudden downpour hit while we were halfway through the park. Instead of running for shelter, we kicked off our shoes and danced like nobody was watching.",
    imageUrl: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=2160&q=92",
    color: "#06b6d4",
    songName: "Kiss Me in the Rain"
  },
  {
    id: "mg-3",
    roomId: "gallery",
    frameId: "MG_FRAME_3",
    title: "Winter Cabin in the Snow",
    subtitle: "Hot cocoa by the crackling fireplace",
    date: "December 28, 2022",
    category: "Holiday",
    description: "Snowed in for three days in a cozy mountain cabin. We played board games, made snow angels, and drank spiced hot chocolate wrapped in one giant blanket.",
    imageUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=2160&q=92",
    color: "#38bdf8",
    songName: "Winter Wonderland"
  },
  {
    id: "mg-4",
    roomId: "gallery",
    frameId: "MG_FRAME_4",
    title: "Welcoming Milo Home",
    subtitle: "Our family grew by four paws 🐾",
    date: "March 10, 2023",
    category: "Family",
    description: "The day we adopted our puppy Milo. He immediately curled up between us on the sofa and fell asleep, knowing he was finally home.",
    imageUrl: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=2160&q=92",
    color: "#f59e0b",
    songName: "Count on Me"
  },
  {
    id: "mg-5",
    roomId: "gallery",
    frameId: "MG_FRAME_5",
    title: "Rooftop Acoustic Jam",
    subtitle: "Strumming chords under city lights",
    date: "June 18, 2023",
    category: "Music",
    description: "Sitting on the rooftop watching the city skyline glow while practicing our favorite acoustic songs. The world was quiet, but we felt completely alive.",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=2160&q=92",
    color: "#ec4899",
    songName: "Thinking Out Loud"
  },
  {
    id: "mg-6",
    roomId: "gallery",
    frameId: "MG_FRAME_6",
    title: "The Golden Sunset Kiss",
    subtitle: "Where ocean meets forever",
    date: "August 30, 2023",
    category: "Romance",
    description: "Barefoot in the soft sand as the tide kissed our feet. The sky was painted in shades of violet, peach, and gold—a picture-perfect memory carved in time.",
    imageUrl: "https://images.unsplash.com/photo-1474552226712-ac0f0961a954?auto=format&fit=crop&w=2160&q=92",
    color: "#f43f5e",
    songName: "La Vie En Rose"
  },
  {
    id: "mg-7",
    roomId: "gallery",
    frameId: "MG_FRAME_7",
    title: "Morning Coffee & Smiles",
    subtitle: "Warm cups in quiet mornings",
    date: "September 14, 2023",
    category: "Moments",
    description: "Quiet morning light pouring across the table over two steaming mugs.",
    imageUrl: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=2160&q=92",
    color: "#f59e0b",
    songName: "Better Together"
  },
  {
    id: "mg-8",
    roomId: "gallery",
    frameId: "MG_FRAME_8",
    title: "Walking Hand in Hand",
    subtitle: "Every path feels right together",
    date: "October 02, 2023",
    category: "Romance",
    description: "Strolling side by side through quiet tree-lined lanes without checking the clock.",
    imageUrl: "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=2160&q=92",
    color: "#e11d48",
    songName: "All of Me"
  },
  {
    id: "mg-9",
    roomId: "gallery",
    frameId: "MG_FRAME_9",
    title: "Lanterns in the Night Sky",
    subtitle: "Wishes floating softly upward",
    date: "November 05, 2023",
    category: "Festival",
    description: "Warm paper lanterns rising into the evening air surrounded by golden bokeh.",
    imageUrl: "https://images.unsplash.com/photo-1513279922550-250c2129b13a?auto=format&fit=crop&w=2160&q=92",
    color: "#d97706",
    songName: "I See the Light"
  },
  {
    id: "mg-10",
    roomId: "gallery",
    frameId: "MG_FRAME_10",
    title: "Mountain Trail Sunrise",
    subtitle: "Above the morning mist",
    date: "November 19, 2023",
    category: "Travel",
    description: "Watching the first pink rays break across the cool hillside ridge together.",
    imageUrl: "https://images.unsplash.com/photo-1501901609772-df0848060b33?auto=format&fit=crop&w=2160&q=92",
    color: "#0ea5e9",
    songName: "I'm Yours"
  },
  {
    id: "mg-11",
    roomId: "gallery",
    frameId: "MG_FRAME_11",
    title: "Candlelit Evening",
    subtitle: "Laughter in warm amber light",
    date: "December 04, 2023",
    category: "Date Night",
    description: "Soft candlelight reflections and endless stories across the dinner table.",
    imageUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=2160&q=92",
    color: "#be123c",
    songName: "At Last"
  },
  {
    id: "mg-12",
    roomId: "gallery",
    frameId: "MG_FRAME_12",
    title: "Spring Garden Walk",
    subtitle: "Blossoms along the pathway",
    date: "January 18, 2024",
    category: "Nature",
    description: "Wandering beneath fresh blooming arches on a sunny Sunday afternoon.",
    imageUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=2160&q=92",
    color: "#10b981",
    songName: "Lover"
  },
  {
    id: "mg-13",
    roomId: "gallery",
    frameId: "MG_FRAME_13",
    title: "By the Tranquil Lake",
    subtitle: "Ripples and quiet reflection",
    date: "February 09, 2024",
    category: "Travel",
    description: "Sitting by the still blue lake watching the clouds drift lazily past.",
    imageUrl: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=2160&q=92",
    color: "#3b82f6",
    songName: "Beyond"
  },
  {
    id: "mg-14",
    roomId: "gallery",
    frameId: "MG_FRAME_14",
    title: "Rose Petals & Promises",
    subtitle: "Soft vows remembered forever",
    date: "February 14, 2024",
    category: "Valentine",
    description: "Warm bouquets, sweet handwritten notes, and timeless promises.",
    imageUrl: "https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?auto=format&fit=crop&w=2160&q=92",
    color: "#f43f5e",
    songName: "My Valentine"
  },
  {
    id: "mg-15",
    roomId: "gallery",
    frameId: "MG_FRAME_15",
    title: "City Lights Silhouette",
    subtitle: "Just the two of us downtown",
    date: "March 03, 2024",
    category: "Evening",
    description: "Stopping along the illuminated boardwalk while traffic blurred behind us.",
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2160&q=92",
    color: "#6366f1",
    songName: "City of Stars"
  },
  {
    id: "mg-16",
    roomId: "gallery",
    frameId: "MG_FRAME_16",
    title: "picnic Under the Oaks",
    subtitle: "Sunlit meadow afternoon",
    date: "April 12, 2024",
    category: "Picnic",
    description: "Fruit baskets, music, and lazy clouds drifting overhead all afternoon.",
    imageUrl: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=2160&q=92",
    color: "#22c55e",
    songName: "Golden Hour"
  },
  {
    id: "mg-17",
    roomId: "gallery",
    frameId: "MG_FRAME_17",
    title: "Coastal Breeze",
    subtitle: "Waves rolling to shore",
    date: "May 15, 2024",
    category: "Beach",
    description: "Cool sea spray and footprints erased slowly by incoming waves.",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2160&q=92",
    color: "#0284c7",
    songName: "Ocean Eyes"
  },
  {
    id: "mg-18",
    roomId: "gallery",
    frameId: "MG_FRAME_18",
    title: "Warm Portrait",
    subtitle: "Caught mid-laugh",
    date: "June 22, 2024",
    category: "Portrait",
    description: "A candid frame captured right in the middle of an inside joke.",
    imageUrl: "https://images.unsplash.com/photo-1516589091380-5d8e87df6999?auto=format&fit=crop&w=2160&q=92",
    color: "#ec4899",
    songName: "Photograph"
  },
  {
    id: "mg-19",
    roomId: "gallery",
    frameId: "MG_FRAME_19",
    title: "Golden Meadow Horizon",
    subtitle: "Sunsets painted in amber",
    date: "July 19, 2024",
    category: "Nature",
    description: "Standing in tall grass as the sun dipped gently beneath the hills.",
    imageUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=2160&q=92",
    color: "#dfb76c",
    songName: "Turning Page"
  },
  {
    id: "mg-20",
    roomId: "gallery",
    frameId: "MG_FRAME_20",
    title: "Forever Portrait",
    subtitle: "Always side by side",
    date: "August 28, 2024",
    category: "Milestone",
    description: "A timeless frame rounding out our wall of cherished memories.",
    imageUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=2160&q=92",
    color: "#881337",
    songName: "Forever After All"
  },

  // --- CELEBRATION ROOM MEMORIES ---
  {
    id: "cel-1",
    roomId: "celebration",
    frameId: "CEL_FRAME_1",
    title: "The Birthday Surprise Party 🎂",
    subtitle: "Balloons, cake and tears of joy",
    date: "June 04, 2023",
    category: "Birthday",
    description: "Seeing your face light up with pure joy when all our closest friends jumped out with 50 helium balloons and your favorite cake.",
    imageUrl: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=2160&q=92",
    color: "#f43f5e",
    songName: "Happy Birthday Acoustic"
  },
  {
    id: "cel-2",
    roomId: "celebration",
    frameId: "CEL_FRAME_2",
    title: "Anniversary Candlelight Dinner",
    subtitle: "A toast to endless shared laughter",
    date: "October 14, 2023",
    category: "Anniversary",
    description: "A private candlelit dinner under the gazebo, reminiscing about the year gone by and looking at every photo we took from day one.",
    imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=2160&q=92",
    color: "#dfb76c",
    songName: "Just the Way You Are"
  },
  {
    id: "cel-3",
    roomId: "celebration",
    frameId: "CEL_FRAME_3",
    title: "New Year Midnight Sparklers",
    subtitle: "Welcoming 2024 in each other's arms",
    date: "January 01, 2024",
    category: "New Year",
    description: "Standing on the terrace with sparklers as fireworks lit up the midnight sky. As the clock struck 12, there was nowhere else in the universe I would rather be.",
    imageUrl: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=2160&q=92",
    color: "#8b5cf6",
    songName: "Firework Acoustic"
  },

  // --- FUTURE DREAMS ROOM MEMORIES ---
  {
    id: "fd-1",
    roomId: "future-dreams",
    frameId: "FD_FRAME_1",
    title: "Our Dream Lakehouse 🏡",
    subtitle: "Wood, warmth and morning mist",
    date: "Our Future Vision",
    category: "Dream Home",
    description: "A peaceful timber house perched right on the edge of a serene mountain lake, with a wide wooden deck for morning chai, a cozy reading nook, and a kayak ready by the dock.",
    imageUrl: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=2160&q=92",
    color: "#10b981",
    songName: "Home"
  },
  {
    id: "fd-2",
    roomId: "future-dreams",
    frameId: "FD_FRAME_2",
    title: "Cherry Blossom Journey",
    subtitle: "Lantern-lit alleys and spring blossoms",
    date: "Bucket List",
    category: "Travel Dream",
    description: "Wandering through spring blossoms at night under glowing lanterns, exploring quiet shrines, and drinking hot matcha together.",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=2160&q=92",
    color: "#f43f5e",
    songName: "Spring Breeze"
  },
  {
    id: "fd-3",
    roomId: "future-dreams",
    frameId: "FD_FRAME_3",
    title: "Growing Old Hand in Hand",
    subtitle: "Wrinkled hands, unshakeable love",
    date: "Forever & Ever",
    category: "Promise",
    description: "Sitting side by side on rocking chairs on our porch sixty years from now, still laughing at silly jokes, with our hearts just as hopelessly in love as they are today.",
    imageUrl: "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=2160&q=92",
    color: "#dfb76c",
    songName: "Stand by Me"
  }
];
