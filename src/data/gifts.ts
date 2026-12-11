import { asset } from "@/lib/asset";

export type GiftBoxTheme = "burgundy" | "evergreen" | "navy" | "ivory";
export type GiftBoxShape = "square" | "rect" | "round";
export type GiftContentType = "text" | "question" | "image" | "audio";

export interface GiftQuestionOption {
  label: string;
  reply: string;
}

export interface GiftItem {
  id: number;
  label: string;
  theme: GiftBoxTheme;
  ribbon: "gold" | "burgundy" | "ivory" | "navy" | "evergreen";
  shape: GiftBoxShape;
  hasWaxSeal?: boolean;
  type: GiftContentType;
  title: string;
  message: string;
  subNote?: string;
  image?: string;
  audioClip?: string;
  question?: {
    prompt: string;
    options: GiftQuestionOption[];
  };
  unlocksSecretRoom?: boolean;
}

/**
 * Editable data for Scene 3 — 12 Magical Gifts.
 * Uses only authentic details supplied by Yousef (Renad, "روح قلبي",
 * the playful "مين بيحب التاني أكتر؟" debate, the cantaloupe joke,
 * tea & coffee, and shared warmth). Feel free to customize any entry,
 * add real image paths, or attach optional short audio clips.
 */
export const MAGICAL_GIFTS: GiftItem[] = [
  {
    id: 1,
    label: "هدية ١",
    theme: "burgundy",
    ribbon: "gold",
    shape: "square",
    hasWaxSeal: true,
    type: "text",
    title: "أول تفصيلة في عالمك",
    message:
      "كل سنة وانتي طيبة يا روح قلبي. الصندوق ده مجرد تسخين… كل هدية هنا فيها حتة صغيرة معمولة علشان تضحكي وتتبسطي.",
    subNote: "١٢.١٢.٢٠٢٦",
  },
  {
    id: 2,
    label: "هدية ٢",
    theme: "evergreen",
    ribbon: "burgundy",
    shape: "rect",
    type: "question",
    title: "السؤال اللي محسوم من زمان",
    message: "جاوبي بصراحة… من غير ما تضحكي:",
    question: {
      prompt: "مين بيحب التاني أكتر؟",
      options: [
        {
          label: "ريناد طبعاً",
          reply:
            "محاولة لطيفة جداً يا روح قلبي 😂 بس الموضوع ده محسوم من ناحيتي… أنا أكتر بكتير.",
        },
        {
          label: "يوسف أكيد",
          reply:
            "أخيراً اعترفتي! 😂 خلاص الإجابة اتسجلت رسمي ومفيش تراجع فيها.",
        },
      ],
    },
  },
  {
    id: 3,
    label: "هدية ٣",
    theme: "navy",
    ribbon: "ivory",
    shape: "round",
    type: "question",
    title: "فقرة الكانتالوب الرسمية",
    message: "بمناسبة الشتا والثلج والقرية اللي إحنا فيها دي…",
    question: {
      prompt: "لو قدامنا دلوقتي كانتالوب في عز التلج ده؟",
      options: [
        {
          label: "هات الكانتالوب حالاً",
          reply:
            "كنت عارف 😂 مفيش شتا ولا تلج يوقف حوار الكانتالوب أبداً.",
        },
        {
          label: "لأ خلينا في الدفا دلوقتي",
          reply:
            "متأكدة؟ يعني لو جبتلك كانتالوب دلوقتي هتقولي لأ؟ مش مصدق خالص 😂",
        },
      ],
    },
  },
  {
    id: 4,
    label: "هدية ٤",
    theme: "ivory",
    ribbon: "evergreen",
    shape: "square",
    hasWaxSeal: true,
    type: "question",
    title: "شاي ولا قهوة؟",
    message: "البيت الخشبي دافي بره التلج… نعمل إيه نشربه؟",
    question: {
      prompt: "اختاري مشروب القعدة:",
      options: [
        {
          label: "كوباية شاي مظبوطة",
          reply:
            "أحلى قعدة في الدنيا… شاي سخن وكلام مبيخلصش معاكي.",
        },
        {
          label: "فنجان قهوة رايق",
          reply:
            "قهوة مظبوطة وقعدة رايقة… المهم إنك معايا فيها، ده اللي بيخلي ليها طعم.",
        },
      ],
    },
  },
  {
    id: 5,
    label: "هدية ٥",
    theme: "burgundy",
    ribbon: "gold",
    shape: "round",
    type: "image",
    title: "الهدية النبيتي",
    message:
      "أحلى حاجة فيكي إنك بتخلّي أبسط لحظة تبقى مميزة، ومن غير ما تحاولي حتى… وجودك لوحده بيغيّر اليوم كله.",
    image: asset("/images/gift-burgundy.webp"),
  },
  {
    id: 6,
    label: "هدية ٦",
    theme: "ivory",
    ribbon: "burgundy",
    shape: "square",
    type: "text",
    title: "راحة من غير تمثيل",
    message:
      "أكتر حاجة بحبها معاكي إني على حقيقتي تماماً… لا محتاج أرتّب كلامي ولا أمثّل، مجرد إني أتكلم معاكي بيرتاح بالي.",
  },
  {
    id: 7,
    label: "هدية ٧",
    theme: "navy",
    ribbon: "evergreen",
    shape: "rect",
    type: "text",
    title: "تفصيلة صغيرة ليا",
    message:
      "لو حصلتلي أي حاجة حلوة أول اسم بيجي في دماغي أحكيله هو انتي… ولو حصلت حاجة تضايقني برضه مبرتاحش غير لما أحكيلك انتي وبس.",
  },
  {
    id: 8,
    label: "هدية ٨",
    theme: "evergreen",
    ribbon: "gold",
    shape: "round",
    hasWaxSeal: true,
    type: "image",
    title: "الهدية الخضراء",
    message:
      "حبيت القرية دي تفضل دافية وهادية زيك… كل نور صغير فيها بيقولك إنك أغلى حاجة عندي يا ريناد.",
    image: asset("/images/gift-evergreen.webp"),
  },
  {
    id: 9,
    label: "هدية ٩",
    theme: "burgundy",
    ribbon: "navy",
    shape: "rect",
    type: "text",
    title: "إنك فاهماني من غير كلام",
    message:
      "مش أي حد يقدر يفهمني وأنا ساكت، بس انتي بتعرفي اللي جوايا قبل ما أتكلم… ودي لوحدها عندي بالدنيا كلها.",
  },
  {
    id: 10,
    label: "هدية ١٠",
    theme: "ivory",
    ribbon: "navy",
    shape: "round",
    type: "text",
    title: "وعد صغير",
    message:
      "عارف إني ساعات بعصب أو بسكت لما أزعل، بس والله عمري ما هبعد عنك، وهفضل دايماً أحاول أكون أحسن علشانك يا روح قلبي.",
  },
  {
    id: 11,
    label: "هدية ١١",
    theme: "evergreen",
    ribbon: "gold",
    shape: "square",
    hasWaxSeal: true,
    type: "text",
    title: "فاضل صندوق واحد",
    message:
      "قربتي جداً من السر الكبير في البيت الخشبي… الصندوق الجاي فيه مفتاح المكان اللي مستنيكي جوه.",
  },
  {
    id: 12,
    label: "هدية ١٢",
    theme: "navy",
    ribbon: "burgundy",
    shape: "square",
    hasWaxSeal: true,
    type: "text",
    title: "مفتاح الغرفة السرية",
    message:
      "لقيتي المفتاح! دلوقتي الغرفة السرية جوه البيت الخشبي اتفتحتلك… وفيها حاجة سايبهالك مخصوص هناك.",
    subNote: "تم فتح الغرفة السرية",
    unlocksSecretRoom: true,
  },
];
