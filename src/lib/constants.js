/** Order statuses — must match Market-Back/constants/order.js. Labels live in i18n under "status.<id>". */
export const ORDER_STATUSES = [
  { id: "pending", tone: "warning" },
  { id: "confirmed", tone: "secondary" },
  { id: "inProcess", tone: "secondary" },
  { id: "inShipping", tone: "secondary" },
  { id: "delivered", tone: "success" },
  { id: "rejected", tone: "destructive" },
];

export function getOrderStatus(status) {
  const key = String(status || "").toLowerCase();
  return ORDER_STATUSES.find((s) => s.id.toLowerCase() === key) || { id: "unknown", tone: "muted" };
}

/** Sort ids understood by the API. Labels live in i18n under "sort.<id>". */
export const SORT_OPTIONS = ["newest", "bestselling", "price-lowtohigh", "price-hightolow", "title-atoz", "title-ztoa"];

/** Stored in English (what the API and couriers expect), shown in the visitor's language. */
export const EGYPT_GOVERNORATES = [
  { id: "Cairo", ar: "القاهرة" },
  { id: "Giza", ar: "الجيزة" },
  { id: "Alexandria", ar: "الإسكندرية" },
  { id: "Qalyubia", ar: "القليوبية" },
  { id: "Port Said", ar: "بورسعيد" },
  { id: "Suez", ar: "السويس" },
  { id: "Luxor", ar: "الأقصر" },
  { id: "Aswan", ar: "أسوان" },
  { id: "Asyut", ar: "أسيوط" },
  { id: "Beheira", ar: "البحيرة" },
  { id: "Beni Suef", ar: "بني سويف" },
  { id: "Dakahlia", ar: "الدقهلية" },
  { id: "Damietta", ar: "دمياط" },
  { id: "Faiyum", ar: "الفيوم" },
  { id: "Gharbia", ar: "الغربية" },
  { id: "Ismailia", ar: "الإسماعيلية" },
  { id: "Kafr El Sheikh", ar: "كفر الشيخ" },
  { id: "Matrouh", ar: "مطروح" },
  { id: "Minya", ar: "المنيا" },
  { id: "Monufia", ar: "المنوفية" },
  { id: "New Valley", ar: "الوادي الجديد" },
  { id: "North Sinai", ar: "شمال سيناء" },
  { id: "Qena", ar: "قنا" },
  { id: "Red Sea", ar: "البحر الأحمر" },
  { id: "Sharqia", ar: "الشرقية" },
  { id: "Sohag", ar: "سوهاج" },
  { id: "South Sinai", ar: "جنوب سيناء" },
];

export const governorateLabel = (id, lang) =>
  lang === "ar" ? EGYPT_GOVERNORATES.find((g) => g.id === id)?.ar || id : id;

export const LOW_STOCK_THRESHOLD = 5;
export const STORE_NAME = "Nodum Gallery";
export const ANNOUNCEMENT_DISMISS_KEY = "nodum-announcement-dismissed";
