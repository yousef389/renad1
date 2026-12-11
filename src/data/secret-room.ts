export interface SecretRoomObject {
  id: string;
  label: string;
  message: string;
  pos2D: { x: number; y: number };
  pos3D: [number, number, number];
  isDrawer?: boolean;
}

export const SECRET_ROOM_OBJECTS: SecretRoomObject[] = [
  {
    id: "fireplace",
    label: "المدفأة الدافية",
    message:
      "أحلى قعدة في الشتا قدام النار دي… ومعاها شاي أو قهوة، وضحكنا اللي مبيخلصش.",
    pos2D: { x: 34, y: 62 },
    pos3D: [-1.05, 0.35, -1.7],
  },
  {
    id: "mini-tree",
    label: "الشجرة الصغيرة",
    message:
      "حتى جوه الغرفة السرية سبتلك شجرة صغيرة منوّرة… علشان كل ركن في العالم ده يبقى فيه لمعة دهبي ليكي.",
    pos2D: { x: 13, y: 58 },
    pos3D: [-2.6, 0.4, -1.3],
  },
  {
    id: "shelves",
    label: "رف الهدايا والكتب",
    message:
      "كل تفصيلة صغيرة هنا بتفكرني إن وجودك خلا كل حاجة في حياتي ليها طعم مختلف.",
    pos2D: { x: 54, y: 31 },
    pos3D: [0.45, 1.35, -1.75],
  },
  {
    id: "chair",
    label: "الكرسي المخمل",
    message:
      "اقعدي هنا وخدي نفسك… عشان الحاجة اللي مستخبية في الدرج اللي جنبك هي أهم حاجة عملتها في الموقع كله.",
    pos2D: { x: 65, y: 64 },
    pos3D: [1.45, 0.15, -0.8],
  },
  {
    id: "drawer",
    label: "الدرج السري",
    message:
      "فتحتي الدرج السري… جواه ظرف عاجي مقفول بختم شمع نبيتي ومكتوب جواه كلام من قلبي ليكي يا ريناد.",
    pos2D: { x: 53, y: 52 },
    pos3D: [0.35, 0.25, -1.65],
    isDrawer: true,
  },
];

export const REQUIRED_DISCOVERIES_BEFORE_DRAWER = 2;
