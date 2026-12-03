/** Where services are delivered, and the addresses of the centres, as the earlier portal listed them. */
const LOCI: [code: string, en: string, te: string, servicesEn: string, servicesTe: string][] = [
  ["L-1", "ILAC centre and labour adda", "ఐలాక్ కేంద్రం మరియు లేబర్ అడ్డా", "Registration, assisted desk, welfare facilitation, grievance intake, information, counselling, kiosks, token and queue", "నమోదు, సహాయ కౌంటర్, సంక్షేమ సహాయం, ఫిర్యాదుల స్వీకరణ, సమాచారం, కౌన్సెలింగ్, కియోస్క్‌లు, టోకెన్ మరియు వరుస"],
  ["L-2", "Worksite", "పని ప్రదేశం", "Worksite visits, vocational exposure, safety sessions, employer engagement, offline field capture", "పని ప్రదేశ సందర్శనలు, వృత్తి పరిచయం, భద్రతా సెషన్లు, యజమానులతో సంప్రదింపులు, ఆఫ్‌లైన్ క్షేత్ర నమోదు"],
  ["L-3", "Household", "కుటుంబం", "Household baseline survey, profiling, dependant pathways, outreach", "కుటుంబ ప్రాథమిక సర్వే, వివరాల సేకరణ, ఆధారితుల మార్గాలు, చేరువ కార్యక్రమాలు"],
  ["L-4", "Job mela and camps", "జాబ్ మేళా మరియు శిబిరాలు", "Registration, check-in, interviews, offers, placement follow-up, RPL and camp services", "నమోదు, హాజరు, ఇంటర్వ్యూలు, ఆఫర్లు, ఉద్యోగ అనుసరణ, RPL మరియు శిబిర సేవలు"],
  ["L-5", "Remote and assisted channels", "రిమోట్ మరియు సహాయ మాధ్యమాలు", "Web and mobile, helpline, IVR, WhatsApp, alerts, status tracking", "వెబ్ మరియు మొబైల్, హెల్ప్‌లైన్, IVR, వాట్సాప్, హెచ్చరికలు, స్థితి తెలుసుకోవడం"],
  ["L-6", "Back office", "బ్యాక్ ఆఫీస్", "Reports, dashboards, administration, configuration, integration, department onboarding", "నివేదికలు, డాష్‌బోర్డులు, పరిపాలన, కాన్ఫిగరేషన్, అనుసంధానం, శాఖల చేరిక"],
];
export const loci = (lang: "en" | "te") => LOCI.map(([code, en, te, sen, ste]) => ({ code, name: lang === "te" ? te : en, services: lang === "te" ? ste : sen }));

const ADDRESS: Record<string, { en: string; te: string }> = {
  S12: { en: "Old Bus Stand Road, Mangalagiri, Guntur District 522503", te: "పాత బస్టాండ్ రోడ్, మంగళగిరి, గుంటూరు జిల్లా 522503" },
  S09: { en: "Labour Adda Complex, Gollapudi Centre, Vijayawada Rural, NTR District 521225", te: "లేబర్ అడ్డా కాంప్లెక్స్, గొల్లపూడి సెంటర్, విజయవాడ గ్రామీణ, ఎన్టీఆర్ జిల్లా 521225" },
};
export const centreAddress = (code: string, lang: "en" | "te") => ADDRESS[code]?.[lang] ?? "";

export const BOARD_CONTACT = {
  address: { en: "Andhra Pradesh Building and Other Construction Workers Welfare Board, Paturis Pride, Papaiah Street, Seetharampuram, Vijayawada 520002", te: "ఆంధ్రప్రదేశ్ భవన మరియు ఇతర నిర్మాణ కార్మికుల సంక్షేమ బోర్డు, పాటూరిస్ ప్రైడ్, పాపయ్య వీధి, సీతారామపురం, విజయవాడ 520002" },
  phone: "0866-2436311", email: "ceo-boc@ap.gov.in", website: "https://apbocwwb.ap.gov.in/apbocwwb/",
  hours: { en: "Monday to Saturday, 10:30 to 17:00, except public holidays and second Saturdays", te: "సోమవారం నుండి శనివారం, 10:30 నుండి 17:00, ప్రభుత్వ సెలవులు మరియు రెండవ శనివారాలు మినహా" },
};
