import { asset } from "@/lib/asset";

export interface VillageHotspot {
  id: string;
  label: string;
  subtitle: string;
  message: string;
  position3D: [number, number, number];
  cameraTarget: [number, number, number];
  cameraPos: [number, number, number];
  pos2D: { x: number; y: number };
  image: string;
  video?: string;
  poster?: string;
}

export const VILLAGE_HOTSPOTS: VillageHotspot[] = [
  {
    id: "tree",
    label: "شجرة الساحة الكبيرة",
    subtitle: "قلب القرية الشتوية",
    message:
      "كل لمبة دهبي على الشجرة دي محطوطة علشان تخلي القرية منوّرة زيك… لفي حوالينها وشوفي النجمة اللي فوق.",
    position3D: [0, 2.1, 0],
    cameraTarget: [0, 1.4, 0],
    cameraPos: [0.4, 2.5, 4.9],
    pos2D: { x: 49, y: 40 },
    image: asset("/images/christmas-tree.webp"),
    video: asset("/videos/tree-orbit.mp4"),
    poster: asset("/videos/posters/tree-orbit.webp"),
  },
  {
    id: "cabin",
    label: "البيت الخشبي الدافي",
    subtitle: "مدخنة شغالة وشاي سخن جوه",
    message:
      "الدفا كله هنا… شبابيك منورة وكوباية شاي أو قهوة رايقة، وجوه البيت ده مستنيكي متحف الذكريات والغرفة السرية.",
    position3D: [2.5, 1.35, -0.55],
    cameraTarget: [2.4, 0.9, -0.5],
    cameraPos: [4.6, 2.1, 2.8],
    pos2D: { x: 67, y: 38 },
    image: asset("/images/cabin.webp"),
    video: asset("/videos/cabin-chimney.mp4"),
    poster: asset("/videos/posters/cabin-chimney.webp"),
  },
  {
    id: "train",
    label: "قطار القرية الصغير",
    subtitle: "بيلف حوالين الساحة بالراحه",
    message:
      "القطار ده مبيقفش غير لما تضحكي 😂 بيلف الساحة كلها ويرجع تاني لنفس المكان… زي ما كل كلامي بيرجعلك انتي في الآخر.",
    position3D: [-2.4, 0.75, 1.45],
    cameraTarget: [-2.1, 0.4, 1.3],
    cameraPos: [-4.6, 1.9, 4.1],
    pos2D: { x: 33, y: 63 },
    image: asset("/images/train.webp"),
    video: asset("/videos/train-movement.mp4"),
    poster: asset("/videos/posters/train-movement.webp"),
  },
  {
    id: "pond",
    label: "البحيرة المتجمدة",
    subtitle: "مراية النجوم والشفق",
    message:
      "هادية ورايقة وعليها انعكاس الأنوار… نفس الهدوء اللي بحس بيه وأنا بتكلم معاكي آخر اليوم يا روح قلبي.",
    position3D: [1.55, 0.35, 1.75],
    cameraTarget: [1.4, 0.15, 1.6],
    cameraPos: [3.2, 2.0, 4.8],
    pos2D: { x: 61, y: 63 },
    image: asset("/images/village-overview.webp"),
    video: asset("/videos/village-reveal.mp4"),
    poster: asset("/videos/posters/village-reveal.webp"),
  },
  {
    id: "lanterns",
    label: "ممر الفوانيس",
    subtitle: "الطريق للهدايا الاثنتي عشرة",
    message:
      "نورتيلك الطريق بالفوانيس علشان مفيش تفصيلة تفوتك… بعد ما تلفي القرية، في ١٢ هدية مستنيينك تفتحيهم واحدة واحدة.",
    position3D: [-1.45, 0.9, -1.6],
    cameraTarget: [-1.2, 0.6, -1.4],
    cameraPos: [-3.4, 2.2, 2.2],
    pos2D: { x: 40, y: 47 },
    image: asset("/images/world-master-reference.webp"),
    video: asset("/videos/star-discovery.mp4"),
    poster: asset("/videos/posters/star-discovery.webp"),
  },
];
