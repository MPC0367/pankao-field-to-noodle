export const products = [
  {
    id: "rice-stick",
    name: "Rice stick",
    thai: "เส้นผัดไทย",
    format: "Flat ribbons",
    use: "Wok & broth",
    alt: "A sheaf of flat, ivory dried rice ribbons",
    dish: "Prawn pad Thai",
    dishThai: "ผัดไทยกุ้ง",
    dishImage: "pad-thai",
    dishAlt: "Tamarind-coated rice ribbons with prawns, lime and bean sprouts",
    description:
      "Medium-cut ribbons of rice flour with a little more chew than vermicelli. Their flat surface carries a tamarind glaze as readily as a spoonful of broth.",
    pairing: "Tamarind, garlic chives & lime",
    kitchen:
      "Toss the ribbons with tamarind and prawns, then fold in bean sprouts at the end. Serve with crushed peanuts and a wedge of lime for contrast.",
    alternative:
      "For a soup, pair the same cut with chicken broth, sliced spring onion and fried garlic.",
  },
  {
    id: "vermicelli",
    name: "Rice vermicelli",
    thai: "เส้นหมี่",
    format: "Fine strands",
    use: "Light soups",
    alt: "Folded skeins of hair-fine white rice vermicelli",
    dish: "Clear-broth noodle soup",
    dishThai: "เส้นหมี่น้ำใส",
    dishImage: "clear-broth",
    dishAlt: "Fine vermicelli and shredded chicken in clear broth with herbs",
    description:
      "Fine white threads made from rice flour. The delicate strands gather broth between them, making this cut a natural match for a light, aromatic soup.",
    pairing: "Chicken broth, coriander & fried garlic",
    kitchen:
      "Set the fine strands in a bowl with shredded chicken and bean sprouts. Ladle over clear broth and finish with coriander and a little fried garlic.",
    alternative:
      "For a dry dish, toss the vermicelli with garlic, chives and crisp bean sprouts.",
  },
  {
    id: "rice-flake",
    name: "Rice flakes",
    thai: "เส้นก๋วยจั๊บ",
    format: "Rice sheets",
    use: "Spiced soups",
    alt: "Pale square and triangular dried rice flakes",
    dish: "Five-spice kuai chap",
    dishThai: "ก๋วยจั๊บน้ำข้น",
    dishImage: "kuai-chap",
    dishAlt: "Rolled rice flakes in five-spice broth with pork and braised egg",
    description:
      "Small squares and triangles of dried rice sheet curl as they cook. Their soft folds give kuai chap, a Thai-Chinese noodle soup, its distinctive bite.",
    pairing: "Five-spice broth, braised pork & egg",
    kitchen:
      "Spoon the curled flakes into a dark, fragrant broth with braised pork and half a soy-braised egg. Spring onion and coriander brighten the bowl.",
    alternative:
      "For the wok, pair the softened flakes with chili, garlic and holy basil in a pad kee mao.",
  },
  {
    id: "brown-rice",
    name: "Brown rice noodles",
    thai: "เส้นข้าวกล้อง",
    format: "Brown rice ribbons",
    use: "Herb-led stir-fries",
    alt: "A loose bundle of tawny brown rice noodles",
    dish: "Holy basil mushroom noodles",
    dishThai: "เส้นข้าวกล้องผัดกะเพราเห็ด",
    dishImage: "basil-noodles",
    dishAlt: "Brown rice ribbons with mushrooms, red chili and holy basil",
    description:
      "Brown rice gives these noodles their warm colour. Try them with mushrooms, green herbs and a light seasoning that lets the rice come through.",
    pairing: "Holy basil, mushrooms & fresh chili",
    kitchen:
      "Brown the mushrooms first, then toss with the noodles, sliced chili and a little soy sauce. Fold in holy basil just before serving.",
    alternative:
      "For a lighter bowl, pair with ginger broth, greens and toasted garlic.",
  },
];
export const scenes = [
  {
    image: "rice-stick",
    first: "We make",
    second: "rice noodles.",
    label: "Rice sticks · Flat ribbons",
    intro: "Saha Pankao manufactures dried rice noodles in Thailand for private-label food brands and our own Mr. Noodles range.",
    cta: "Explore our noodles",
    target: "#products",
  },
  {
    image: "rice-fields",
    first: "It starts",
    second: "with rice.",
    label: "The Thai rice landscape",
    intro: "Fine strands, flat ribbons and sheets each bring something different to a dish. Find the cut that fits your product.",
    cta: "Meet the cuts",
    target: "#products",
  },
  {
    image: "thai-table",
    first: "A place",
    second: "at the table.",
    label: "The Thai table",
    intro: "Discover the Thai dishes that bring each noodle to life.",
    cta: "Explore the dishes",
    target: "#kitchen",
  },
];

export const moreDishes = [
  {
    product: "vermicelli",
    id: "pad-mee",
    name: "Garlic chive pad mee",
    thai: "ผัดหมี่ใส่กุยช่าย",
    alt: "Fine stir-fried vermicelli with garlic chives, bean sprouts and strips of egg",
    pairing: "Garlic chives, egg & bean sprouts",
    note: "A hot wok brings a little toast to fine rice vermicelli. Toss the strands with garlic chives and a splash of light soy, then fold through bean sprouts and thin strips of omelette.",
  },
  {
    product: "rice-flake",
    id: "drunken-flakes",
    name: "Chili basil rice flakes",
    thai: "ก๋วยจั๊บผัดขี้เมา",
    alt: "Wok-fried rice flakes with chicken, basil, sliced chili and green peppercorns",
    pairing: "Holy basil, chicken & green peppercorns",
    note: "Take rice flakes from the soup pot to the wok. Their soft folds catch the garlic and chili in this pad kee mao. Add chicken and green peppercorns, then finish with a handful of holy basil.",
  },
];
