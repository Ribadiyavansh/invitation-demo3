/* Everything a family changes is in this file. All of it is sample text for the demo. */
export const CONFIG = {
  whatsapp: "",                                  // reply number with country code, digits only (e.g. "9198…"). Empty: WhatsApp asks whom to send it to
  start: "2027-11-19T16:00:00+05:30",            // the countdown runs to this moment
  days: [19, 20, 21], month: [2027, 11],         // marked in the calendar
  calendar: { from: "20271119", to: "20271122" },// whole days; "to" is the day after the last day
  map: "https://www.google.com/maps/search/?api=1&query=Amer+Road+Jaipur",
  names: { en: ["Arjun", "Saanvi"], hi: ["अर्जुन", "सान्वी"] },
  text: {
    en: {
      title: "Arjun & Saanvi, Jaipur, 19 to 21 November 2027",
      lang: "हिन्दी", langLabel: "हिन्दी में पढ़ें",
      forGuest: "For {name}", doorLine: "Arjun and Saanvi are getting married. Come in.", open: "Open the doors", loading: "Lighting the lamps",
      dates: "19 to 21 November 2027", city: "Jaipur",
      inviteLead: "With our parents beside us and our friends around us, we are getting married. We would love you to be there.",
      inviteMore: "Three days in one old haveli on Amer Road. Come early, stay late, and leave your office laptop at home.",
      groom: "Arjun", groomOf: "son of Meera and Rakesh Khanna, Mumbai", bride: "Saanvi", brideOf: "daughter of Anita and Sudhir Kapoor, Delhi",
      funcsTitle: "One courtyard, four times",
      funcs: [
        { key: "mehendi", tab: "Friday", name: "Mehendi and sangeet", when: "Friday 19 November, 4 pm", what: "Henna first, then the dance floor. Your cousins have been rehearsing.", wear: "Pinks and greens", tap: "Tap to shower petals" },
        { key: "haldi", tab: "Saturday morning", name: "Haldi", when: "Saturday 20 November, 9 am", what: "Turmeric, flowers and breakfast. Nobody leaves clean.", wear: "Yellow, and nothing you love", tap: "Tap to throw haldi" },
        { key: "wedding", tab: "Saturday night", name: "Baraat and phere", when: "Saturday 20 November, 6 pm", what: "The baraat reaches the gate at six. The pheras begin at nine, under the open sky.", wear: "Indian formals", tap: "Tap to bless them with petals" },
        { key: "brunch", tab: "Sunday", name: "Farewell brunch", when: "Sunday 21 November, 11 am", what: "Kachori, coffee and goodbyes. Checkout is at two, so there is no rush.", wear: "Whatever is still clean", tap: "Tap to wave goodbye" }],
      wearLabel: "Wear",
      travelTitle: "Getting to Jaipur", places: ["Mumbai", "Delhi", "Jaipur"],
      travel: [
        ["By air", "Jaipur airport is about 50 minutes from the haveli. Send us your flight and a car will be waiting."],
        ["By train or road", "The fast trains from Delhi take about four and a half hours. By car it is around five."],
        ["Where you sleep", "Rooms are held for you at the haveli and the hotel next door, Friday to Sunday, until 15 October."],
        ["Whom to call", "Rohan, Arjun’s brother, for cars and rooms. Diya, Saanvi’s sister, for everything else."]],
      map: "Open the map",
      photosTitle: "Before the wedding", photoOpen: "See it full size", close: "Close",
      photos: ["Jaipur, the evening it was decided", "The ring, two sizes too big", "Lake Pichola, very windy", "Arjun, on time for once", "Saanvi, not amused yet", "Old city, looking for chai"],
      dateTitle: "Keep these three days", dow: ["M", "T", "W", "T", "F", "S", "S"], monthName: "November 2027", units: ["days", "hours", "minutes"], today: "It has begun. See you in the courtyard.", save: "Add to calendar",
      replyTitle: "Will you come?", replyLead: "Each lamp is one of you.", yourName: "Your name", guests: "How many of you?", less: "One fewer", more: "One more", coming: "Which days?", dayNames: ["Friday", "Saturday", "Sunday"], send: "Send on WhatsApp", cannot: "I can’t make it", needName: "Please add your name first.", needDay: "Pick at least one day.",
      msgYes: "Hello! {name} here. We are coming to Arjun and Saanvi’s wedding in Jaipur. Guests: {n}. Days: {days}.", msgNo: "Hello! {name} here. I am sorry, I can’t make it to Jaipur. My love to Arjun and Saanvi.",
      endTitle: "The doors will be open.", endLine: "Arjun and Saanvi, with the Khanna and Kapoor families", share: "Share the invitation", copied: "Link copied", again: "Walk in again",
      courtyard: "The haveli courtyard", skip: "Skip to the invitation"
    },
    hi: {
      title: "अर्जुन और सान्वी, जयपुर, 19 से 21 नवंबर 2027",
      lang: "English", langLabel: "Read in English",
      forGuest: "{name} के लिए", doorLine: "अर्जुन और सान्वी की शादी है। अंदर आइए।", open: "दरवाज़ा खोलिए", loading: "दीये जल रहे हैं",
      dates: "19 से 21 नवंबर 2027", city: "जयपुर",
      inviteLead: "माता-पिता के आशीर्वाद और दोस्तों के साथ हम शादी कर रहे हैं। आप आएँगे तो हमें बहुत ख़ुशी होगी।",
      inviteMore: "आमेर रोड की एक पुरानी हवेली में पूरे तीन दिन। जल्दी आइए, देर तक रुकिए, और दफ़्तर का लैपटॉप घर पर छोड़ आइए।",
      groom: "अर्जुन", groomOf: "मीरा और राकेश खन्ना के पुत्र, मुंबई", bride: "सान्वी", brideOf: "अनीता और सुधीर कपूर की पुत्री, दिल्ली",
      funcsTitle: "एक आँगन, चार पहर",
      funcs: [
        { key: "mehendi", tab: "शुक्रवार", name: "मेहंदी और संगीत", when: "शुक्रवार 19 नवंबर, शाम 4 बजे", what: "पहले मेहंदी, फिर नाच-गाना। भाई-बहनों की तैयारी पूरी है।", wear: "गुलाबी और हरा", tap: "छूकर फूल बरसाइए" },
        { key: "haldi", tab: "शनिवार सुबह", name: "हल्दी", when: "शनिवार 20 नवंबर, सुबह 9 बजे", what: "हल्दी, फूल और नाश्ता। साफ़ कपड़ों में कोई नहीं लौटेगा।", wear: "पीला, जो ख़राब हो सके", tap: "छूकर हल्दी लगाइए" },
        { key: "wedding", tab: "शनिवार रात", name: "बारात और फेरे", when: "शनिवार 20 नवंबर, शाम 6 बजे", what: "बारात छह बजे द्वार पर पहुँचेगी। फेरे रात नौ बजे, खुले आसमान के नीचे।", wear: "पारंपरिक पोशाक", tap: "छूकर आशीर्वाद दीजिए" },
        { key: "brunch", tab: "रविवार", name: "विदाई का नाश्ता", when: "रविवार 21 नवंबर, सुबह 11 बजे", what: "कचौरी, कॉफ़ी और विदाई। कमरे दो बजे तक आपके हैं, आराम से आइए।", wear: "जो भी साफ़ बचा हो", tap: "छूकर विदा कीजिए" }],
      wearLabel: "पहनावा",
      travelTitle: "जयपुर कैसे पहुँचें", places: ["मुंबई", "दिल्ली", "जयपुर"],
      travel: [
        ["हवाई जहाज़ से", "जयपुर हवाई अड्डा हवेली से लगभग 50 मिनट दूर है। अपनी फ़्लाइट बता दीजिए, गाड़ी तैयार मिलेगी।"],
        ["ट्रेन या सड़क से", "दिल्ली से तेज़ ट्रेन लगभग साढ़े चार घंटे लेती है। गाड़ी से क़रीब पाँच घंटे।"],
        ["ठहरना", "हवेली और पास के होटल में शुक्रवार से रविवार तक आपके लिए कमरे 15 अक्टूबर तक रखे हैं।"],
        ["किसे फ़ोन करें", "गाड़ी और कमरे के लिए रोहन, अर्जुन के भाई। बाक़ी हर बात के लिए दीया, सान्वी की बहन।"]],
      map: "नक्शा खोलिए",
      photosTitle: "शादी से पहले", photoOpen: "बड़ी तस्वीर देखिए", close: "बंद कीजिए",
      photos: ["जयपुर, जिस शाम बात पक्की हुई", "अँगूठी, दो नाप बड़ी", "पिछोला झील, तेज़ हवा", "अर्जुन, पहली बार समय पर", "सान्वी, अभी हँसी नहीं आई", "पुराना शहर, चाय की तलाश"],
      dateTitle: "ये तीन दिन हमारे नाम", dow: ["सो", "मं", "बु", "गु", "शु", "श", "र"], monthName: "नवंबर 2027", units: ["दिन", "घंटे", "मिनट"], today: "उत्सव शुरू हो गया है। आँगन में मिलते हैं।", save: "कैलेंडर में जोड़िए",
      replyTitle: "आप आएँगे?", replyLead: "हर दीया आप में से एक के लिए।", yourName: "आपका नाम", guests: "कितने लोग आएँगे?", less: "एक कम", more: "एक और", coming: "कौन-से दिन?", dayNames: ["शुक्रवार", "शनिवार", "रविवार"], send: "WhatsApp पर भेजिए", cannot: "मैं नहीं आ पाऊँगा/पाऊँगी", needName: "पहले अपना नाम लिखिए।", needDay: "कम से कम एक दिन चुनिए।",
      msgYes: "नमस्ते! मैं {name}। हम अर्जुन और सान्वी की शादी में जयपुर आ रहे हैं। मेहमान: {n}। दिन: {days}।", msgNo: "नमस्ते! मैं {name}। माफ़ कीजिए, इस बार जयपुर नहीं आ पाऊँगा/पाऊँगी। अर्जुन और सान्वी को बहुत प्यार।",
      endTitle: "द्वार खुले मिलेंगे।", endLine: "अर्जुन और सान्वी, खन्ना और कपूर परिवार के साथ", share: "निमंत्रण भेजिए", copied: "लिंक कॉपी हो गया", again: "फिर से अंदर आइए",
      courtyard: "हवेली का आँगन", skip: "सीधे निमंत्रण पर जाइए"
    }
  }
};
