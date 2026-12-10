/** AWGZO products shown on /products and /product/:id. */
export type ProductIcon = 'compass' | 'face' | 'hand' | 'game' | 'flask';

export interface ProductPitchFeature { title: string; text: string }
export interface ProductPitchStep { title: string; text: string }
export interface ProductPitch {
  headline: string;
  intro: string;
  problem: string;
  solution: string;
  value: string;
  closing: string;
  features: ProductPitchFeature[];
  steps: ProductPitchStep[];
  audience: string[];
}

export interface AwgzoProduct {
  id: string;
  name: string;
  tag: string;
  description: string;
  icon: ProductIcon;
  url: string;
  demoPath?: string;
  videoUrl?: string;
  poster?: string;
  pitch: ProductPitch;
}

export const AWGZO_PRODUCTS: AwgzoProduct[] = [
  {
    id: "ar-tourist-guide",
    name: "AR Tourist Guide",
    tag: "AR · Tourism",
    description: "Interactive 3D and AR tourist guide for Lahore Fort and the Japanese heritage pavilion, with a speaking character that narrates every landmark.",
    icon: "compass",
    url: "https://artouristguide.vercel.app/",
    demoPath: "/ar-tourist-guide/",
    pitch: {
      headline: "Walk through history. Hear it told.",
      intro: "The AR Tourist Guide turns a visit to Lahore Fort and the Japanese heritage pavilion into a story you can see and hear. A friendly speaking character walks beside you and narrates every landmark, in 3D and in AR, right from your phone.",
      problem: "Heritage sites are full of stories, but most visitors only get a small plaque and a quick glance. The history is there, yet it rarely reaches the people standing right in front of it.",
      solution: "We built an interactive guide with a speaking character and detailed 3D landmarks. Visitors explore each place on screen or place it in the real world with AR, while the guide explains what they are looking at.",
      value: "Visitors stay longer, understand more and remember the place. Sites get a modern, shareable way to tell their story without printing a single new sign.",
      closing: "Want a guide like this for your own site, museum or city? Tell us about it and we will build it with you. Or try this one first.",
      features: [
        {
          title: "A guide that speaks",
          text: "A character narrates every landmark so visitors listen and look instead of reading.",
        },
        {
          title: "Interactive 3D landmarks",
          text: "Rotate, zoom and explore detailed 3D models of the heritage sites.",
        },
        {
          title: "AR in the real world",
          text: "Bring the landmarks into your own space and view them from every angle.",
        },
        {
          title: "Two sites, one guide",
          text: "Lahore Fort and the Japanese heritage pavilion live together in a single experience.",
        },
        {
          title: "Opens from a link",
          text: "No store download. Share the link or put it on a QR code and start exploring.",
        },
      ],
      steps: [
        {
          title: "Open the link",
          text: "Visit the guide on any modern phone or computer.",
        },
        {
          title: "Choose a site",
          text: "Pick Lahore Fort or the Japanese heritage pavilion.",
        },
        {
          title: "Meet your guide",
          text: "The speaking character introduces the place and the landmarks.",
        },
        {
          title: "Explore landmark by landmark",
          text: "Tap a landmark to see it in 3D or AR and hear its story.",
        },
      ],
      audience: [
        "Tourism boards",
        "Museums & heritage sites",
        "Travel agencies",
        "Schools & study trips",
        "Cultural events"
      ],
    },
  },
  {
    id: "tryon-face",
    name: "Virtual Try-On for Face",
    tag: "WebAR · Try-On",
    description: "Try earrings, necklaces, hairbands, hair clips and hijabs live with your camera or a photo. Every piece follows your face in real time.",
    icon: "face",
    url: "https://awgzo.com/tryon-face/",
    demoPath: "/tryon-face/",
    pitch: {
      headline: "See it on you before it reaches your cart.",
      intro: "Virtual Try-On for Face lets shoppers try earrings, necklaces, hairbands, hair clips and hijabs using their own camera or a photo. Each piece sits on the face and follows every movement in real time.",
      problem: "Online shoppers cannot tell how an accessory will look on them. That doubt slows down buying decisions and leads to returns and abandoned carts.",
      solution: "We built a browser-based AR try-on. Customers switch on their camera, or upload a photo, and the product appears on their face right away, from a quick glance at a pair of earrings to a full hijab style.",
      value: "Shoppers decide faster and with more confidence. Stores get a more engaging catalogue that feels like a mirror in a real shop.",
      closing: "Ready to let your customers try your products before they buy? Tell us about your catalogue and we will set it up for you. Or try the live demo first.",
      features: [
        {
          title: "Live camera try-on",
          text: "Pieces follow your face in real time as you turn and move.",
        },
        {
          title: "Photo try-on",
          text: "Prefer not to use the camera? Upload a photo and try everything on it.",
        },
        {
          title: "Five accessory types",
          text: "Earrings, necklaces, hairbands, hair clips and hijabs in one experience.",
        },
        {
          title: "Realistic 3D models",
          text: "Products are shown as 3D models so shape, size and shine look true to life.",
        },
        {
          title: "No app needed",
          text: "It runs in the browser, so customers can try instantly from your shop link.",
        },
      ],
      steps: [
        {
          title: "Open the try-on",
          text: "Visit the link on your phone or computer.",
        },
        {
          title: "Choose camera or photo",
          text: "Allow the camera for live mode or upload a photo.",
        },
        {
          title: "Pick an accessory",
          text: "Select earrings, a necklace, a hairband, clips or a hijab.",
        },
        {
          title: "Look in the mirror",
          text: "See the piece on your face and swap until you love it.",
        },
      ],
      audience: [
        "Jewellery brands",
        "Fashion accessory stores",
        "Hijab & modest wear brands",
        "Online boutiques",
        "Beauty & lifestyle shops"
      ],
    },
  },
  {
    id: "tryon-hands",
    name: "Virtual Try-On for Hands",
    tag: "WebAR · Try-On",
    description: "Try watches, rings and bracelets on your hand with live camera tracking, before you buy.",
    icon: "hand",
    url: "https://hand-try-on.vercel.app/",
    demoPath: "/tryon-hands/",
    pitch: {
      headline: "Your hand. Your style. Tried before you buy.",
      intro: "Virtual Try-On for Hands puts watches, rings and bracelets on your hand using only your camera. The piece stays on your hand as you turn it, so you can judge the look from every angle.",
      problem: "A watch, ring or bracelet is a personal purchase. Photos on a white background do not show how a piece looks on a real hand, so many people hesitate or send it back.",
      solution: "We built a live hand-tracking try-on that runs in the browser. Customers hold up their hand, choose a piece and see it on their own wrist or finger straight away.",
      value: "Customers feel sure about size and style, and stores turn browsing into buying with an experience that feels like trying the piece at the counter.",
      closing: "Want your own watches, rings or bracelets to be tried on this way? Tell us about your collection and we will make it happen. Or open the live demo first.",
      features: [
        {
          title: "Live hand tracking",
          text: "Pieces follow your hand as you rotate, move and flip it.",
        },
        {
          title: "Watches, rings and bracelets",
          text: "Try the most popular hand and wrist accessories in one place.",
        },
        {
          title: "Fits your hand",
          text: "Each piece is placed on the right finger or wrist so it looks natural.",
        },
        {
          title: "Compare in seconds",
          text: "Switch between pieces instantly and keep the one you like most.",
        },
        {
          title: "Runs in the browser",
          text: "Nothing to install. Open the link, allow the camera and start.",
        },
      ],
      steps: [
        {
          title: "Open the try-on",
          text: "Visit the link on any device with a camera.",
        },
        {
          title: "Allow the camera",
          text: "Hold your hand in front of the screen.",
        },
        {
          title: "Choose a piece",
          text: "Pick a watch, ring or bracelet from the list.",
        },
        {
          title: "Turn and compare",
          text: "Rotate your hand to see it from every side.",
        },
      ],
      audience: [
        "Watch retailers",
        "Jewellers",
        "Bangle & bracelet makers",
        "E-commerce stores",
        "Gift & lifestyle brands"
      ],
    },
  },
  {
    id: "ar-bowling-game",
    name: "AR Bowling Game",
    tag: "WebAR · Game",
    description: "Surface-tracked AR bowling game that turns any table into a playable lane. Open it on your phone and start rolling.",
    icon: "game",
    url: "https://bowling-ar.vercel.app/",
    demoPath: "/ar-bowling-game/",
    pitch: {
      headline: "Turn any table into a bowling lane.",
      intro: "The AR Bowling Game uses your phone camera to find a flat surface and rolls out a full bowling lane on top of it. Open the link, point at a table and start bowling.",
      problem: "Brands and events struggle to give people something playful that they actually remember. Most digital games need a download, a long setup, or a screen that people forget a minute later.",
      solution: "We built a surface-tracked AR game that runs in the browser. The lane appears in the real room, so players feel like they are bowling right in front of them, with no app and no extra hardware.",
      value: "It is easy to share, quick to learn and fun to show off. That makes it a strong hook for activations, launches and brand campaigns.",
      closing: "Want an AR game built around your brand or event? Tell us what you have in mind and we will turn it into something people will play and share. Or roll a few frames first.",
      features: [
        {
          title: "Surface tracking",
          text: "The game finds a table or floor and places the lane on it.",
        },
        {
          title: "A lane in your room",
          text: "The pins and lane appear in the real world, not on a flat screen.",
        },
        {
          title: "Phone only",
          text: "Everything you need is the camera and screen you already carry.",
        },
        {
          title: "Instant play",
          text: "Open the link and roll. There is no account and no download.",
        },
        {
          title: "Easy to brand",
          text: "The lane, pins and ball can carry a brand look for campaigns and events.",
        },
      ],
      steps: [
        {
          title: "Open the link",
          text: "Use your phone browser and allow camera access.",
        },
        {
          title: "Scan a surface",
          text: "Point at a table or floor until the lane appears.",
        },
        {
          title: "Aim and roll",
          text: "Send the ball down the lane and knock down the pins.",
        },
        {
          title: "Challenge friends",
          text: "Hand over the phone and see who scores best.",
        },
      ],
      audience: [
        "Event marketers",
        "Brand activations",
        "Game studios",
        "Expos & venues",
        "Casual players"
      ],
    },
  },
  {
    id: "ar-chemist-lab",
    name: "AR Chemist Lab",
    tag: "AR · Education",
    description: "Interactive AR chemistry lab where you can explore experiments and reactions in an immersive learning experience.",
    icon: "flask",
    url: "https://lab-tan-beta.vercel.app/",
    demoPath: "/ar-chemist-lab/",
    videoUrl: "/videos/ar-chemist-lab.mp4",
    pitch: {
      headline: "A full chemistry lab. No chemicals, no risk.",
      intro: "The AR Chemist Lab brings experiments and reactions to life in an immersive AR space. Students can explore, try and watch results happen right in front of them, safely and as many times as they like.",
      problem: "Chemistry is hard to learn from a textbook, and many schools cannot give every student a well-equipped lab or enough time to experiment. Reactions that cannot be seen are hard to understand.",
      solution: "We created an interactive AR lab where learners run experiments in a virtual space. Reactions play out visually, so abstract ideas become something students can see and explore.",
      value: "Learners get more practice, more curiosity and a safer way to make mistakes. Teachers get a tool that supports the lesson without extra equipment.",
      closing: "Want AR learning built for your classroom, course or platform? Tell us what you teach and we will design the experience with you. Or step into the lab first.",
      features: [
        {
          title: "Hands-on experiments",
          text: "Students explore experiments step by step instead of just reading about them.",
        },
        {
          title: "Reactions you can see",
          text: "Changes and results appear visually so the science makes sense.",
        },
        {
          title: "Safe by design",
          text: "Everything is virtual, so there are no spills, no fumes and no cost per experiment.",
        },
        {
          title: "Learn by repeating",
          text: "Try again as often as needed until the idea clicks.",
        },
        {
          title: "Opens in the browser",
          text: "Share one link with a whole class and start learning right away.",
        },
      ],
      steps: [
        {
          title: "Open the lab",
          text: "Visit the link on a phone, tablet or computer.",
        },
        {
          title: "Pick an experiment",
          text: "Choose what you want to explore.",
        },
        {
          title: "Run the reaction",
          text: "Follow the steps and watch what happens.",
        },
        {
          title: "Review and repeat",
          text: "Go again to test the idea and learn from it.",
        },
      ],
      audience: [
        "Schools & colleges",
        "Ed-tech companies",
        "Science teachers",
        "Students",
        "Training centres"
      ],
    },
  },
];

