export type Leader = { key: string; nameEn: string; nameTe: string; titleEn: string; titleTe: string; photo: string };

/** Office holders shown in the header and on the About page. Change them here when an office holder changes. */
export const DEFAULT_LEADERS: Leader[] = [
  { key: "cm", nameEn: "Sri N. Chandrababu Naidu", nameTe: "శ్రీ ఎన్. చంద్రబాబు నాయుడు", titleEn: "Hon'ble Chief Minister, Government of Andhra Pradesh", titleTe: "గౌరవ ముఖ్యమంత్రి, ఆంధ్రప్రదేశ్ ప్రభుత్వం", photo: "/brand/leaders/cm.jpg" },
  { key: "minister", nameEn: "Sri Vasamsetti Subhash", nameTe: "శ్రీ వాసంశెట్టి సుభాష్", titleEn: "Hon'ble Minister for LFB & IMS Department, Government of Andhra Pradesh", titleTe: "గౌరవ కార్మిక, ఫ్యాక్టరీలు, బాయిలర్లు మరియు వైద్య బీమా సేవల శాఖ మంత్రి", photo: "/brand/leaders/minister.jpg" },
  { key: "chairman", nameEn: "Sri Valavala Mallikarjuna Rao (Babji)", nameTe: "శ్రీ వలవల మల్లికార్జునరావు (బాబ్జి)", titleEn: "Hon'ble Chairman, APB&OCW Board, Government of Andhra Pradesh", titleTe: "గౌరవ చైర్మన్, ఏపీ భవన మరియు ఇతర నిర్మాణ కార్మికుల సంక్షేమ బోర్డు", photo: "/brand/leaders/chairman.jpg" },
];
