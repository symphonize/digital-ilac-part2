import type { Bi } from "./labour-info";

/**
 * A few lines on each Act, in plain words, shown under the one-line summary on the Acts and policies page: what the law
 * does and what it means for a worker. Keyed by the Act's title in labour-info.ts. A general guide only; the Act itself
 * (linked on the page) is the authority.
 */
export const ACT_ABOUT: Record<string, Bi> = {
  "Andhra Pradesh Labour Welfare Fund Act 1987": {
    en: "Workers and employers of covered establishments, such as shops, factories and motor transport undertakings, pay small contributions into the fund. The A.P. Labour Welfare Board uses the money for welfare schemes for needy workers.",
    te: "దుకాణాలు, ఫ్యాక్టరీలు, మోటారు రవాణా సంస్థల వంటి వాటిలోని కార్మికులు మరియు యజమానులు ఈ నిధికి చిన్న మొత్తాలు చెల్లిస్తారు. ఈ డబ్బును ఏపీ కార్మిక సంక్షేమ బోర్డు అవసరంలో ఉన్న కార్మికుల సంక్షేమ పథకాలకు ఉపయోగిస్తుంది.",
  },
  "Andhra Pradesh Factories and Establishments (National, Festival and Other Holidays) Act 1974": {
    en: "Gives employees of factories and establishments the national and festival holidays notified by the State Government each year. An employer who needs staff to work on such a day must follow the rules the Act sets for it.",
    te: "ప్రతి సంవత్సరం రాష్ట్ర ప్రభుత్వం ప్రకటించే జాతీయ మరియు పండుగ సెలవులను ఫ్యాక్టరీలు, సంస్థల ఉద్యోగులకు ఈ చట్టం ఇస్తుంది. అలాంటి రోజున పని చేయించాలంటే యజమాని చట్టంలోని నియమాలను పాటించాలి.",
  },
  "AP Integrated Registration Act 2015": {
    en: "An establishment can register under several labour laws with one application and one registration number, instead of visiting a separate office for each law. It cuts paperwork for employers and makes compliance faster.",
    te: "ప్రతి చట్టానికి వేర్వేరు కార్యాలయానికి వెళ్లకుండా, ఒకే దరఖాస్తు మరియు ఒకే నమోదు సంఖ్యతో సంస్థ అనేక కార్మిక చట్టాల కింద నమోదు కావచ్చు. ఇది యజమానులకు కాగితం పనిని తగ్గించి నిబంధనల పాటింపును వేగవంతం చేస్తుంది.",
  },
  "Andhra Pradesh Muttah, Jattu, Hamal and other Manual Workers Act 1976": {
    en: "Covers workers who load, unload and carry goods in markets and godowns, often paid by the load. It regulates their registration, wages and working conditions so that they are not left without protection.",
    te: "మార్కెట్లు, గోదాములలో సరుకులు ఎక్కించడం, దించడం, మోయడం చేసే కార్మికులను ఇది కవర్ చేస్తుంది. వీరికి తరచుగా లోడ్ ప్రకారం చెల్లిస్తారు. వారికి రక్షణ ఉండేలా నమోదు, వేతనాలు, పని పరిస్థితులను ఇది నియంత్రిస్తుంది.",
  },
  "Andhra Pradesh Shops and Establishments Act 1998": {
    en: "Sets working hours, weekly rest days, leave, holidays and wage payment in shops, hotels, offices and other commercial establishments. Employers must register the establishment and keep records of the people who work there.",
    te: "దుకాణాలు, హోటళ్లు, కార్యాలయాలు, ఇతర వాణిజ్య సంస్థలలో పని గంటలు, వారపు విశ్రాంతి, సెలవులు, వేతన చెల్లింపును ఇది నిర్ణయిస్తుంది. యజమానులు సంస్థను నమోదు చేసి అక్కడ పనిచేసేవారి రికార్డులు ఉంచాలి.",
  },
  "The Building and other Construction Workers (Regulation of Employment and Conditions of Service) Act 1996": {
    en: "The main law for construction workers. It regulates their employment, safety, health and welfare, and requires building employers to register. State Welfare Boards such as APBOCWWB are set up under it to run welfare schemes for registered workers.",
    te: "నిర్మాణ కార్మికులకు ప్రధాన చట్టం ఇది. వారి ఉపాధి, భద్రత, ఆరోగ్యం, సంక్షేమాన్ని నియంత్రిస్తుంది మరియు భవన యజమానులు నమోదు కావాలని చెబుతుంది. నమోదైన కార్మికుల కోసం సంక్షేమ పథకాలు నడపడానికి APBOCWWB వంటి రాష్ట్ర సంక్షేమ బోర్డులు దీని కింద ఏర్పడ్డాయి.",
  },
  "The Building and other Construction Workers Welfare Cess Act 1996": {
    en: "Allows a welfare cess to be collected on the cost of construction work. The money goes to the State Welfare Board, which pays for the schemes for registered construction workers and their families.",
    te: "నిర్మాణ పని ఖర్చుపై సంక్షేమ సెస్ వసూలు చేయడానికి ఇది అనుమతిస్తుంది. ఆ డబ్బు రాష్ట్ర సంక్షేమ బోర్డుకు వెళ్తుంది, అది నమోదైన నిర్మాణ కార్మికులు మరియు వారి కుటుంబాల పథకాలకు ఖర్చు చేస్తుంది.",
  },
  "The Unorganised Workers' Social Security Act 2008": {
    en: "Provides for social security schemes such as life and disability cover, health and maternity benefits and old-age protection for workers in the unorganised sector. It also sets up national and State advisory boards to guide these schemes.",
    te: "అసంఘటిత రంగ కార్మికులకు జీవిత, వైకల్య బీమా, ఆరోగ్య, ప్రసూతి ప్రయోజనాలు, వృద్ధాప్య రక్షణ వంటి సామాజిక భద్రత పథకాలను ఇది అందిస్తుంది. ఈ పథకాలకు మార్గదర్శనం చేయడానికి జాతీయ మరియు రాష్ట్ర సలహా బోర్డులను కూడా ఏర్పాటు చేస్తుంది.",
  },
  "The Employee's Compensation Act 1923": {
    en: "If a worker is injured, falls ill because of the job or dies at work, the employer must pay compensation to the worker or the family. The Act sets the amounts for death and for each degree of disability, and a Commissioner decides disputed claims.",
    te: "పని కారణంగా కార్మికుడు గాయపడినా, అనారోగ్యం పాలైనా, మరణించినా యజమాని కార్మికునికి లేదా కుటుంబానికి పరిహారం చెల్లించాలి. మరణానికి, వివిధ స్థాయిల వైకల్యానికి మొత్తాలను చట్టం నిర్ణయిస్తుంది, వివాదాస్పద క్లెయిమ్‌లను కమిషనర్ నిర్ణయిస్తారు.",
  },
  "The Minimum Wages Act 1948": {
    en: "Allows the Government to fix the lowest wage that may be paid for scheduled jobs, and to revise it from time to time. Paying less than the notified minimum wage is an offence, and workers can complain to the labour authorities.",
    te: "నిర్దేశిత పనులకు చెల్లించాల్సిన కనీస వేతనాన్ని ప్రభుత్వం నిర్ణయించి, ఎప్పటికప్పుడు సవరించడానికి ఇది అనుమతిస్తుంది. ప్రకటించిన కనీస వేతనం కంటే తక్కువ చెల్లించడం నేరం, కార్మికులు కార్మిక అధికారులకు ఫిర్యాదు చేయవచ్చు.",
  },
  "The Payment of Wages Act 1936": {
    en: "Says that wages must be paid on time and in money, and that only deductions allowed by law can be made. A worker whose wages are delayed or wrongly cut can make a claim before the authority named in the Act.",
    te: "వేతనాలు సమయానికి, నగదు రూపంలో చెల్లించాలని, చట్టం అనుమతించిన మినహాయింపులే చేయాలని ఇది చెబుతుంది. వేతనం ఆలస్యమైనా, తప్పుగా కోత పెట్టినా కార్మికుడు చట్టంలో పేర్కొన్న అధికారి వద్ద క్లెయిమ్ చేయవచ్చు.",
  },
  "The Payment of Bonus Act 1965": {
    en: "Requires eligible establishments to pay an annual bonus to employees who have worked for the minimum period in the year. The bonus is linked to profit or productivity, within the minimum and maximum limits the Act fixes.",
    te: "సంవత్సరంలో కనీస కాలం పనిచేసిన ఉద్యోగులకు అర్హత గల సంస్థలు వార్షిక బోనస్ చెల్లించాలని ఇది కోరుతుంది. చట్టం నిర్ణయించిన కనిష్ఠ, గరిష్ఠ పరిమితులలో లాభం లేదా ఉత్పాదకతతో బోనస్ ముడిపడి ఉంటుంది.",
  },
  "The Payment of Gratuity Act 1972": {
    en: "An employee who has completed five years of service gets a lump-sum gratuity on retirement, resignation or disablement. On death it is paid to the nominee. The amount depends on the last salary and the years of service.",
    te: "ఐదు సంవత్సరాల సేవ పూర్తిచేసిన ఉద్యోగికి పదవీ విరమణ, రాజీనామా లేదా వైకల్యం సమయంలో ఒకేసారి గ్రాట్యుటీ లభిస్తుంది. మరణిస్తే నామినీకి చెల్లిస్తారు. మొత్తం చివరి జీతం మరియు సేవా సంవత్సరాలపై ఆధారపడి ఉంటుంది.",
  },
  "The Maternity Benefit Act 1961": {
    en: "Gives women workers paid maternity leave and protects them from being dismissed while on it. It also covers a medical bonus, nursing breaks and crèche facilities in larger establishments.",
    te: "మహిళా కార్మికులకు వేతనంతో కూడిన ప్రసూతి సెలవు ఇస్తుంది, ఆ సమయంలో ఉద్యోగం నుండి తొలగించకుండా రక్షిస్తుంది. వైద్య బోనస్, పాలిచ్చే విరామాలు, పెద్ద సంస్థలలో క్రెచ్ సౌకర్యాలను కూడా కవర్ చేస్తుంది.",
  },
  "The Equal Remuneration Act 1976": {
    en: "Requires employers to pay men and women the same pay for the same or similar work. It also bars discrimination between men and women when people are recruited.",
    te: "ఒకే లేదా సమాన పనికి పురుషులు, స్త్రీలకు సమాన వేతనం ఇవ్వాలని యజమానులను ఇది కోరుతుంది. నియామకాలలో పురుషులు, స్త్రీల మధ్య వివక్షను కూడా నిషేధిస్తుంది.",
  },
  "The Contract Labour (Regulation and Abolition) Act 1970": {
    en: "Regulates work done through contractors. Principal employers and contractors must register or hold licences, pay wages on time and provide basic facilities such as drinking water and rest rooms.",
    te: "కాంట్రాక్టర్ల ద్వారా చేయించే పనిని ఇది నియంత్రిస్తుంది. ప్రధాన యజమానులు, కాంట్రాక్టర్లు నమోదు లేదా లైసెన్స్ పొందాలి, వేతనాలు సమయానికి చెల్లించాలి, తాగునీరు, విశ్రాంతి గదుల వంటి కనీస సౌకర్యాలు కల్పించాలి.",
  },
  "The Inter-State Migrant Workmen Act 1979": {
    en: "Protects workers brought from another state by a contractor. They must be paid fair wages and given a journey allowance, a displacement allowance and suitable housing and medical care.",
    te: "కాంట్రాక్టర్ మరో రాష్ట్రం నుండి తీసుకొచ్చిన కార్మికులను ఇది రక్షిస్తుంది. వారికి న్యాయమైన వేతనాలు, ప్రయాణ భత్యం, స్థానభ్రంశ భత్యం, తగిన నివాసం మరియు వైద్య సౌకర్యం ఇవ్వాలి.",
  },
  "The Child and Adolescent Labour (Prohibition and Regulation) Act 1986": {
    en: "Bans work by children below 14 years, except limited help in a family business outside school hours, and bans adolescents of 14 to 18 years from hazardous work. Employers who break these rules can be punished.",
    te: "14 సంవత్సరాల లోపు పిల్లలు పని చేయడాన్ని (పాఠశాల వేళల తర్వాత కుటుంబ వ్యాపారంలో పరిమిత సహాయం మినహా) ఇది నిషేధిస్తుంది, 14 నుండి 18 ఏళ్ల కౌమారులు ప్రమాదకర పనులు చేయకుండా నిషేధిస్తుంది. నియమాలు ఉల్లంఘించే యజమానులకు శిక్ష ఉంటుంది.",
  },
  "The Industrial Disputes Act 1947": {
    en: "Provides ways to settle disputes between employers and workers through conciliation, arbitration and labour courts. It also lays down rules for strikes, lock-outs, lay-off, retrenchment and closure.",
    te: "రాజీ, మధ్యవర్తిత్వం, కార్మిక న్యాయస్థానాల ద్వారా యజమానులు, కార్మికుల మధ్య వివాదాలను పరిష్కరించే మార్గాలను ఇది అందిస్తుంది. సమ్మెలు, లాక్-అవుట్లు, లేఆఫ్, తొలగింపు, మూసివేతకు నియమాలను కూడా నిర్దేశిస్తుంది.",
  },
  "The Industrial Employment (Standing Orders) Act 1946": {
    en: "Requires larger establishments to publish written conditions of service, called standing orders, covering working hours, leave, misconduct and termination. A certifying officer approves them, so workers know the rules in advance.",
    te: "పని గంటలు, సెలవులు, దుష్ప్రవర్తన, తొలగింపు వంటి అంశాలపై స్టాండింగ్ ఆర్డర్లు అనే లిఖిత సేవా నిబంధనలను పెద్ద సంస్థలు ప్రచురించాలని ఇది కోరుతుంది. ధృవీకరణ అధికారి వాటిని ఆమోదిస్తారు, కాబట్టి కార్మికులకు నియమాలు ముందే తెలుస్తాయి.",
  },
  "The Trade Unions Act 1926": {
    en: "Lets workers form and register trade unions and gives registered unions legal standing. It sets rules for membership, funds and accounts, and protects union office-bearers from certain legal action for lawful union activity.",
    te: "కార్మికులు కార్మిక సంఘాలను ఏర్పాటు చేసి నమోదు చేసుకోవడానికి ఇది అనుమతిస్తుంది, నమోదైన సంఘాలకు చట్టబద్ధ హోదా ఇస్తుంది. సభ్యత్వం, నిధులు, లెక్కలకు నియమాలు ఉన్నాయి, చట్టబద్ధ సంఘ కార్యకలాపాలకు కొన్ని న్యాయ చర్యల నుండి సంఘ నాయకులను రక్షిస్తుంది.",
  },
  "The Motor Transport Workers Act 1961": {
    en: "Protects drivers, conductors and other workers of motor transport undertakings. It limits hours of work, requires weekly rest, overtime pay and leave, and provides basic welfare facilities such as rest rooms and canteens.",
    te: "మోటారు రవాణా సంస్థల డ్రైవర్లు, కండక్టర్లు, ఇతర కార్మికులను ఇది రక్షిస్తుంది. పని గంటలను పరిమితం చేస్తుంది, వారపు విశ్రాంతి, ఓవర్‌టైమ్ వేతనం, సెలవు కోరుతుంది, విశ్రాంతి గదులు, క్యాంటీన్ల వంటి సంక్షేమ సౌకర్యాలు కల్పిస్తుంది.",
  },
  "The Beedi and Cigar Workers (Conditions of Employment) Act 1966": {
    en: "Covers workers who make beedis and cigars, often at home or in small units. It regulates hours of work, rest, overtime, leave, health and welfare, and requires employers to hold a licence.",
    te: "ఇళ్లలో లేదా చిన్న యూనిట్లలో బీడీలు, సిగార్లు తయారు చేసే కార్మికులను ఇది కవర్ చేస్తుంది. పని గంటలు, విశ్రాంతి, ఓవర్‌టైమ్, సెలవు, ఆరోగ్యం, సంక్షేమాన్ని నియంత్రిస్తుంది, యజమానులు లైసెన్స్ కలిగి ఉండాలని కోరుతుంది.",
  },
  "The Cine-Workers and Cinema Theatre Workers Act 1981": {
    en: "Covers people who work in film production and in cinema theatres. It regulates their hours of work, wages, leave and welfare facilities so that they have the protection other workers have.",
    te: "సినిమా నిర్మాణంలో, సినిమా థియేటర్లలో పనిచేసే వారిని ఇది కవర్ చేస్తుంది. ఇతర కార్మికులకు ఉన్న రక్షణ వీరికీ ఉండేలా పని గంటలు, వేతనాలు, సెలవులు, సంక్షేమ సౌకర్యాలను నియంత్రిస్తుంది.",
  },
  "The Sales Promotion Employees Act 1976": {
    en: "Extends several labour laws to sales promotion employees, such as medical and sales representatives, who work for a company but are not always counted as workers. It gives them protections like those of other employees.",
    te: "కంపెనీ కోసం పనిచేసినా, ఎప్పుడూ కార్మికులుగా పరిగణించని మెడికల్, సేల్స్ ప్రతినిధుల వంటి అమ్మకాల ప్రోత్సాహక ఉద్యోగులకు అనేక కార్మిక చట్టాలను ఇది వర్తింపజేస్తుంది. ఇతర ఉద్యోగులకు ఉన్న వంటి రక్షణలు వారికి లభిస్తాయి.",
  },
  "The Working Journalists and other Newspaper Employees Act 1955": {
    en: "Gives working journalists and other newspaper employees protections such as fixed hours of work, leave, gratuity and wages decided by a wage board. It also makes it easier for them to claim retrenchment benefits.",
    te: "పనిచేసే పాత్రికేయులు, ఇతర వార్తాపత్రిక ఉద్యోగులకు నిర్ణీత పని గంటలు, సెలవు, గ్రాట్యుటీ, వేతన బోర్డు నిర్ణయించే వేతనాల వంటి రక్షణలను ఇది ఇస్తుంది. తొలగింపు ప్రయోజనాలను క్లెయిమ్ చేయడాన్ని కూడా సులభం చేస్తుంది.",
  },
};
