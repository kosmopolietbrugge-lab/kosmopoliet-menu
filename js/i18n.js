/* ============================================================
   Kosmopoliet OS - offline i18n (NL / EN / PT)
   Vertaalt de UI zonder internet. Werkt als een laagje bovenop de
   bestaande code: het bewaart de originele NL-tekst per DOM-node en
   vervangt die door de vertaling uit het woordenboek. Onvertaalde
   zinnen blijven gewoon Nederlands (geen breuk). Het servicesysteem
   (#svc-root) heeft zijn eigen vertaling en wordt hier overgeslagen;
   de tabbladen van Recepten (#fnb-tabs) blijven altijd Nederlands.
   ============================================================ */
(function () {
  'use strict';
  var STORE = 'kosmo-uilang';
  var lang = 'nl';
  var gekozen = ''; try { gekozen = localStorage.getItem(STORE) || ''; } catch (e) {}
  lang = gekozen || 'nl';
  // v0.133.0: op de gastkaart (<html data-gast="1">) zonder eigen keuze meteen de taal van de telefoon, zodat een
  // anderstalige gast niets hoeft te doen. Niet bewaard: kiest de gast zelf een vlag, dan geldt die.
  if (!gekozen && document.documentElement && document.documentElement.getAttribute('data-gast') === '1') {
    var talen = []; try { talen = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || '']; } catch (e) {}
    for (var ti = 0; ti < talen.length; ti++) { var tc = String(talen[ti] || '').slice(0, 2).toLowerCase(); if (['nl', 'en', 'fr', 'de', 'es', 'pt', 'ne'].indexOf(tc) >= 0) { lang = tc; break; } }
  }

  var DICT = {
    ne: {
      // vertaling [assumptie] - graag nagekeken door een moedertaalspreker
      'Mijn profiel': 'मेरो प्रोफाइल', 'Je eigen aanmeldnaam en wachtwoord aanpassen.': 'आफ्नो लगइन नाम र पासवर्ड परिवर्तन गर्नुहोस्।',
      'Clearance & rollen': 'पहुँच र भूमिका', 'Beheren': 'व्यवस्थापन', 'Rollen van teamleden': 'टोली सदस्यका भूमिका',
      'Rollen toewijzen en toegangsniveaus per module/onderdeel instellen.': 'भूमिका तोक्नुहोस् र प्रति मोड्युल/खण्ड पहुँच स्तर सेट गर्नुहोस्।',
      'Pas je eigen aanmeldnaam en wachtwoord aan.': 'आफ्नो लगइन नाम र पासवर्ड परिवर्तन गर्नुहोस्।', 'Profiel opgeslagen': 'प्रोफाइल सुरक्षित गरियो',
      'Aanmelden': 'साइन इन', 'Gebruiker': 'प्रयोगकर्ता', 'Wachtwoord': 'पासवर्ड', 'Onjuist wachtwoord.': 'गलत पासवर्ड।',
      'Afmelden': 'साइन आउट', 'Aangemeld als': 'यसरूपमा साइन इन', 'niet aangemeld': 'साइन इन नगरिएको', 'Enkel voor management': 'व्यवस्थापनका लागि मात्र',
      'Teamleden & toegang': 'टोली सदस्य र पहुँच', 'Teamlid toevoegen': 'टोली सदस्य थप्नुहोस्', 'Nieuw teamlid': 'नयाँ टोली सदस्य', 'wachtwoord': 'पासवर्ड',
      'Beheer teamleden en hun toegangsniveau (help, staff, management). Wijzigingen synchroniseren naar alle toestellen.': 'टोली सदस्य र तिनको पहुँच स्तर (help, staff, management) व्यवस्थापन गर्नुहोस्। परिवर्तनहरू सबै उपकरणमा सिंक हुन्छन्।',
      'Profielen, functies, toegang en wachtwoorden van je crew (enkel management).': 'तपाईंको टोलीका प्रोफाइल, भूमिका, पहुँच र पासवर्ड (व्यवस्थापन मात्र)।',
      'Kaartrecepten': 'मेनु रेसिपी', 'Basisrecepten': 'आधार रेसिपी', 'Ingrediënten': 'सामग्रीहरू', 'Marge-analyse': 'मार्जिन विश्लेषण',
      'Bewerk': 'सम्पादन', 'Kopie': 'प्रतिलिपि', 'Print / PDF': 'प्रिन्ट / PDF', 'Productieblad printen': 'उत्पादन पाना प्रिन्ट गर्नुहोस्',
      'Nieuw basisrecept': 'नयाँ आधार रेसिपी', 'Nieuw kaartrecept': 'नयाँ मेनु रेसिपी', 'Basisrecept bewerken': 'आधार रेसिपी सम्पादन', 'Kaartrecept bewerken': 'मेनु रेसिपी सम्पादन',
      'Naam': 'नाम', 'Naamloos': 'नामरहित', 'Foto': 'फोटो', 'Menu-foto': 'मेनु फोटो', 'Leverancier': 'आपूर्तिकर्ता',
      'Productgroep': 'उत्पादन समूह', 'Productgroep (intern)': 'उत्पादन समूह (आन्तरिक)', 'Extra info': 'थप जानकारी',
      'Korte omschrijving': 'छोटो विवरण', 'Uitgebreide omschrijving': 'विस्तृत विवरण', 'Werkwijze NL': 'विधि NL', 'Procedure EN': 'विधि EN', 'Werktijd (min)': 'काम समय (मिनेट)',
      'Btw': 'भ्याट', 'Btw %': 'भ्याट %', 'Aantal porties': 'पोर्सन संख्या', 'Begingewicht (kg/lt)': 'सुरु तौल (kg/l)', 'Eindgewicht (na waste)': 'अन्तिम तौल (खेर गएपछि)', 'Eindgewicht': 'अन्तिम तौल',
      'Gekocht gewicht (kg/lt)': 'किनेको तौल (kg/l)', 'Gewicht per portie (kg/lt)': 'प्रति पोर्सन तौल (kg/l)', 'Gewicht per portie': 'प्रति पोर्सन तौल',
      'Kook/bakfactor': 'पकाउने/बेक फ्याक्टर', 'Kook/bak begingewicht': 'पकाउने सुरु तौल', 'Gepland gewicht na KBF': 'KBF पछि योजना तौल', 'Opbrengst na KBF': 'KBF पछि उत्पादन',
      'Totaal gepland gewicht': 'कुल योजना तौल', 'Totaal gewicht (voor koken)': 'कुल तौल (पकाउनु अघि)',
      'Kostprijs per kg (foodcost)': 'प्रति kg लागत (फूडकस्ट)', 'Kostprijs per kg': 'प्रति kg लागत', 'Foodcost + arbeid per kg': 'फूडकस्ट + श्रम प्रति kg',
      'Arbeid totaal': 'कुल श्रम', 'Arbeidskost totaal': 'कुल श्रम लागत', 'Doel-foodcost % (voor prijssuggestie)': 'लक्ष्य फूडकस्ट % (मूल्य सुझावका लागि)', 'Gesuggereerde prijs incl.': 'सुझाव गरिएको मूल्य (सहित)',
      'Verkoop excl. btw': 'बिक्री (भ्याट बाहेक)', 'Verkoop incl. btw': 'बिक्री (भ्याट सहित)', 'Verkoopprijs excl. btw': 'बिक्री मूल्य (भ्याट बाहेक)', 'Verkoopprijs incl. btw': 'बिक्री मूल्य (भ्याट सहित)',
      'Extra kosten': 'अतिरिक्त लागत', 'Extra kosten excl. btw': 'अतिरिक्त लागत (भ्याट बाहेक)',
      'F&B cost %': 'F&B लागत %', 'F&B cost per portie': 'प्रति पोर्सन F&B लागत', 'F&B cost/portie': 'F&B लागत/पोर्सन',
      'Totale F&B cost %': 'कुल F&B लागत %', 'Totale F&B cost per portie': 'प्रति पोर्सन कुल F&B लागत', 'Totale F&B cost/portie': 'कुल F&B लागत/पोर्सन', 'Totale foodcost %': 'कुल फूडकस्ट %',
      'Marge per portie (excl.)': 'प्रति पोर्सन मार्जिन (बाहेक)', 'Marge/portie': 'मार्जिन/पोर्सन', 'Operationeel resultaat %': 'सञ्चालन नतिजा %', 'Personeelskost %': 'कर्मचारी लागत %', 'Personeelskost per portie': 'प्रति पोर्सन कर्मचारी लागत',
      'Gepubliceerd in het klantmenu.': 'ग्राहक मेनुमा प्रकाशित।', 'Menukaart niet beschikbaar.': 'मेनु उपलब्ध छैन।', 'Sta pop-ups toe om te printen.': 'प्रिन्ट गर्न पप-अप अनुमति दिनुहोस्।', 'Sta pop-ups toe.': 'पप-अप अनुमति दिनुहोस्।', 'Slaatje niet meegerekend.': 'सलाद समावेश छैन।',
      'Online - gesynct': 'अनलाइन - सिंक भयो', 'Offline - lokaal actief': 'अफलाइन - स्थानीय रूपमा सक्रिय',
      'Openen': 'खोल्नुहोस्', 'Binnenkort': 'चाँडै', 'Terug': 'फर्कनुहोस्', 'Bewerken': 'सम्पादन', 'Opslaan': 'सुरक्षित गर्नुहोस्',
      'KosmoKrew': 'KosmoKrew', 'Keukenmanagement': 'भान्सा व्यवस्थापन', 'Bar/zaalmanagement': 'बार/हल व्यवस्थापन',
      'F&B / Menu Engineering': 'F&B / मेनु इन्जिनियरिङ', 'Business Management': 'व्यापार व्यवस्थापन',
      'Marketing Management': 'मार्केटिङ व्यवस्थापन', 'Housekeeping / Leveranciers': 'हाउसकिपिङ / आपूर्तिकर्ता', 'Settings': 'सेटिङ',
      'Personeel & team': 'कर्मचारी र टोली', 'Keuken & productie': 'भान्सा र उत्पादन', 'Bar & bediening': 'बार र सेवा',
      'Menu & marges': 'मेनु र मार्जिन', 'Cijfers & sturing': 'तथ्याङ्क र सञ्चालन', 'Bereik & gasten': 'पहुँच र पाहुना',
      'Onderhoud & inkoop': 'मर्मत र खरिद', 'Instellingen': 'सेटिङ',
      'Je crew op een plek: roosters, uren, onboarding en interne communicatie voor de hele KosmoKrew.': 'तपाईंको टोली एकै ठाउँमा: तालिका, घण्टा, अनबोर्डिङ र सम्पूर्ण KosmoKrew का लागि आन्तरिक सञ्चार।',
      'Alles wat achter de pass gebeurt: mise en place, tickets, voorraad, recepten en voedselveiligheid.': 'भान्सामा हुने सबै: mise en place, टिकट, भण्डार, रेसिपी र खाद्य सुरक्षा।',
      'De frontlinie van de service: reserveringen, tafelplan, bestellingen, barvoorraad en afrekenen.': 'सेवाको अग्रपंक्ति: आरक्षण, टेबल योजना, अर्डर, बार भण्डार र भुक्तानी।',
      'De kern: bouw je plantaardige kaart, bereken foodcost en marges, analyseer wat verkoopt.': 'मूल: तपाईंको वनस्पतिजन्य मेनु बनाउनुहोस्, फूडकस्ट र मार्जिन गणना गर्नुहोस्, के बिक्छ विश्लेषण गर्नुहोस्।',
      'Het overzicht voor de eigenaar: KPI-dashboard, omzet, boekhouding, cashflow en doelen.': 'मालिकको अवलोकन: KPI ड्यासबोर्ड, कारोबार, लेखा, नगद प्रवाह र लक्ष्य।',
      'Vul je zaal: campagnes, social media, reviews, nieuwsbrief en loyaliteit voor terugkerende gasten.': 'तपाईंको हल भर्नुहोस्: अभियान, सामाजिक सञ्जाल, समीक्षा, न्युजलेटर र फर्किने पाहुनाका लागि वफादारी।',
      'De achtergrond die alles laat draaien: schoonmaak, onderhoud, leveranciers, inkoop en duurzaamheid.': 'सबै चलाउने पृष्ठभूमि: सरसफाइ, मर्मत, आपूर्तिकर्ता, खरिद र दिगोपन।',
      'Beheer je account, gebruikers, thema, menu-visuals en offline-instellingen van Kosmopoliet OS.': 'Kosmopoliet OS को खाता, प्रयोगकर्ता, थिम, मेनु दृश्य र अफलाइन सेटिङ व्यवस्थापन गर्नुहोस्।',
      'Teamleden': 'टोली सदस्यहरू', 'Profielen, functies en contactgegevens van je crew.': 'तपाईंको टोलीका प्रोफाइल, भूमिका र सम्पर्क विवरण।',
      'Roosters': 'तालिका', 'Diensten plannen, ruilen en publiceren per week.': 'साप्ताहिक शिफ्ट योजना, साटासाट र प्रकाशन।',
      'Uren & loon': 'घण्टा र तलब', 'Klok-in/klok-uit, gewerkte uren en loonoverzicht.': 'क्लक-इन/आउट, काम गरेको घण्टा र तलब अवलोकन।',
      'Onboarding': 'अनबोर्डिङ', 'Nieuwe medewerkers, checklists en trainingen.': 'नयाँ कर्मचारी, चेकलिस्ट र तालिम।',
      'Communicatie': 'सञ्चार', 'Interne mededelingen, shift-notities en briefings.': 'आन्तरिक सूचना, शिफ्ट नोट र ब्रिफिङ।',
      'Beschikbaarheid': 'उपलब्धता', 'Verlof, ziekmeldingen en beschikbaarheid beheren.': 'बिदा, बिरामी सूचना र उपलब्धता व्यवस्थापन।',
      'Menu': 'मेनु', 'Open het klant-bestelplatform (QR / URL) voor de gasten.': 'पाहुनाका लागि ग्राहक अर्डर प्लेटफर्म (QR / URL) खोल्नुहोस्।',
      'Mise en place': 'Mise en place', 'Voorbereidingslijsten en prep per shift.': 'प्रति शिफ्ट तयारी सूची र prep।',
      'Service': 'सेवा', 'Live keukentickets per gang - open het servicesysteem (keukenkant).': 'प्रति गाङ लाइभ भान्सा टिकट - सेवा प्रणाली (भान्सा तर्फ) खोल्नुहोस्।',
      'Items en categorieen keuken': 'भान्सा वस्तु र कोटिहरू', 'Beheer keuken-categorieen en gerechten voor de klantkaart.': 'ग्राहक मेनुका लागि भान्सा कोटि र परिकार व्यवस्थापन।',
      'Bestellingen en voorraad keuken': 'भान्सा अर्डर र भण्डार', 'Ingredienten bestellen, tellingen en minimumniveaus.': 'सामग्री अर्डर, गणना र न्यूनतम स्तर।',
      'Verspilling': 'खेर', 'Weggooiregistratie en foodwaste-analyse.': 'फाल्ने रेकर्ड र खाद्य खेर विश्लेषण।',
      'Menu klant': 'ग्राहक मेनु', 'Open de digitale klantkaart (QR / URL) die gasten zien.': 'पाहुनाले देख्ने डिजिटल ग्राहक मेनु (QR / URL) खोल्नुहोस्।',
      'Tafelplan': 'टेबल योजना', 'Zaalindeling en tafelstatus (gedeeld met de zaal).': 'हल लेआउट र टेबल स्थिति (हलसँग साझा)।',
      'Zaalindeling, tafelstatus en capaciteit.': 'हल लेआउट, टेबल स्थिति र क्षमता।',
      'HACCP & allergenen': 'HACCP र एलर्जेन', 'HACCP en allergenen': 'HACCP र एलर्जेन',
      'Temperatuurlogs, hygiene en allergiekaart.': 'तापक्रम लग, सरसफाइ र एलर्जी चार्ट।',
      'Hygiene, temperatuurlogs en allergenenkaart voor de zaal.': 'हलका लागि सरसफाइ, तापक्रम लग र एलर्जेन चार्ट।',
      'Voorbereiding': 'तयारी', 'Mise en place voor de zaal: opdek, glazen en klaarzetten voor service.': 'हलका लागि mise en place: टेबल मिलाउने, गिलास र सेवाको तयारी।',
      'Bestellingen bevestigen en doorsturen - open het servicesysteem (bar/zaalkant).': 'अर्डर पुष्टि र पठाउनुहोस् - सेवा प्रणाली (बार/हल तर्फ) खोल्नुहोस्।',
      'Items en categorieen bar': 'बार वस्तु र कोटिहरू', 'Beheer dranken-categorieen en items voor de klantkaart.': 'ग्राहक मेनुका लागि पेय कोटि र वस्तु व्यवस्थापन।',
      'Bestellingen en voorraad bar': 'बार अर्डर र भण्डार', 'Dranken bestellen, kegs en voorraadtellingen.': 'पेय अर्डर, केग र भण्डार गणना।',
      'Dagafsluiting': 'दिन बन्द', 'Daghistoriek & Z-rapport - snelle toegang tot alles van vandaag.': 'दैनिक इतिहास र Z-रिपोर्ट - आजका सबैमा द्रुत पहुँच।',
      'Reserveringen': 'आरक्षण', 'Boekingen, wachtlijst en no-shows.': 'बुकिङ, प्रतीक्षा सूची र नो-शो।',
      'Menukaart (alle categorieen)': 'मेनु (सबै कोटि)',
      'Recepten': 'रेसिपीहरू', 'F&B rekenmodule': 'F&B क्याल्कुलेटर', 'Ingredienten, basis- en kaartrecepten met kostprijs en marges.': 'लागत र मार्जिनसहित सामग्री, आधार र मेनु रेसिपी।',
      'F&B cost analyse': 'F&B लागत विश्लेषण', 'Per kaartitem: prijs, btw, netto omzet, F&B-cost, geschatte arbeid, herkomst en opmerkingen om weg te werken.': 'प्रति मेनु वस्तु: मूल्य, भ्याट, खुद बिक्री, F&B लागत, अनुमानित श्रम, स्रोत र समाधान गर्नुपर्ने टिप्पणी।', 'Foodcost': 'फूडकस्ट', 'Ingredientkosten en cost-percentage berekenen.': 'सामग्री लागत र लागत प्रतिशत गणना।',
      'Menu-analyse': 'मेनु विश्लेषण', 'Sterren, puzzels, workhorses & dogs.': 'तारा, पजल, वर्कहर्स र डग।',
      'Klantmenu (QR)': 'ग्राहक मेनु (QR)', 'Open de digitale kaart die gasten via QR/URL zien.': 'पाहुनाले QR/URL मार्फत देख्ने डिजिटल मेनु खोल्नुहोस्।',
      'Seizoen & specials': 'सिजन र विशेष', 'Wisselende gerechten en dagsuggesties.': 'परिवर्तनशील परिकार र दैनिक सुझाव।',
      'Dashboard & KPI': 'ड्यासबोर्ड र KPI', 'Live kerncijfers van je zaak in een oogopslag.': 'तपाईंको व्यापारका लाइभ मुख्य तथ्याङ्क एकै नजरमा।',
      'Omzet & rapporten': 'कारोबार र रिपोर्ट', 'Dag-, week- en maandrapporten.': 'दैनिक, साप्ताहिक र मासिक रिपोर्ट।',
      'Balans': 'ब्यालेन्स', 'Wat er binnenkomt en wat eruit gaat: omzet, kosten en saldo, met de btw apart — per periode en per maand.': 'के आउँछ र के जान्छ: बिक्री, लागत र बाँकी, भ्याट छुट्टै — अवधि र महिना अनुसार।', 'Boekhouding': 'लेखा', 'Facturen, kosten en btw-overzicht.': 'बिल, लागत र भ्याट अवलोकन।',
      'Cashflow': 'नगद प्रवाह', 'Inkomsten, uitgaven en liquiditeit.': 'आम्दानी, खर्च र तरलता।',
      'Doelen': 'लक्ष्य', 'Targets stellen en voortgang volgen.': 'लक्ष्य तोक्नुहोस् र प्रगति ट्र्याक गर्नुहोस्।',
      'Rentabiliteit': 'नाफा', 'Marges, break-even en winstgevendheid.': 'मार्जिन, ब्रेक-इभन र नाफादायी।',
      'Campagnes': 'अभियान', 'Acties en promoties plannen en meten.': 'कार्य र प्रवर्द्धन योजना र मापन।',
      'Social media': 'सामाजिक सञ्जाल', 'Posts plannen voor Instagram & Facebook.': 'Instagram र Facebook का लागि पोस्ट योजना।',
      'Reviews': 'समीक्षा', 'Google & TripAdvisor beoordelingen beheren.': 'Google र TripAdvisor समीक्षा व्यवस्थापन।',
      'Nieuwsbrief': 'न्युजलेटर', 'E-mailcampagnes naar je gastenbestand.': 'तपाईंको पाहुना सूचीमा इमेल अभियान।',
      'Loyaliteit': 'वफादारी', 'Spaarkaart en vaste-gastenprogramma.': 'बचत कार्ड र नियमित पाहुना कार्यक्रम।',
      'Gastenbestand': 'पाहुना सूची', 'CRM: contacten en gastvoorkeuren.': 'CRM: सम्पर्क र पाहुना प्राथमिकता।',
      'Schoonmaak': 'सरसफाइ', 'Schoonmaakschemas en afvinklijsten.': 'सफाइ तालिका र चेकलिस्ट।',
      'Onderhoud': 'मर्मत', 'Reparaties en technisch onderhoud opvolgen.': 'मर्मत र प्राविधिक रखरखाव अनुगमन।',
      'Leveranciers': 'आपूर्तिकर्ता', 'Contacten, contracten en levervoorwaarden.': 'सम्पर्क, सम्झौता र आपूर्ति सर्त।',
      'Inkoop & bestellingen': 'खरिद र अर्डर', 'Bestellijsten en leveringen plannen.': 'अर्डर सूची र आपूर्ति योजना।',
      'Afval & duurzaamheid': 'फोहोर र दिगोपन', 'Afvalstromen en groene doelen.': 'फोहोर प्रवाह र हरित लक्ष्य।',
      'Voorraad centraal': 'केन्द्रीय भण्डार', 'Overkoepelend voorraadoverzicht.': 'समग्र भण्डार अवलोकन।',
      'Thema': 'थिम', 'Kies licht of donker, of laat de app je systeem volgen.': 'उज्यालो वा अँध्यारो छान्नुहोस्, वा एपलाई प्रणाली अनुसरण गर्न दिनुहोस्।',
      'Licht': 'उज्यालो', 'Donker': 'अँध्यारो',
      'Grote knoppen': 'ठूला बटन', 'Extra grote tikdoelen voor gebruik op tablet tijdens service.': 'सेवाको समयमा ट्याब्लेटमा प्रयोगका लागि अतिरिक्त ठूला ट्याप लक्ष्य।',
      'Personeelscode': 'कर्मचारी कोड', 'Code voor tafel 0 (personeel, gratis) in het klantmenu. Tafel 0 = personeelsbestelling, rekening € 0.': 'ग्राहक मेनुमा टेबल 0 (कर्मचारी, नि:शुल्क) का लागि कोड। टेबल 0 = कर्मचारी अर्डर, बिल € 0।',
      'Menu visual settings': 'मेनु दृश्य सेटिङ', 'Hero-foto, logo, naam en disclaimer van het klantmenu aanpassen.': 'ग्राहक मेनुको हिरो फोटो, लोगो, नाम र अस्वीकरण परिवर्तन गर्नुहोस्।',
      'Zaakprofiel': 'व्यापार प्रोफाइल', 'Naam, adres en gegevens van Kosmopoliet Eetcafe.': 'Kosmopoliet Eetcafe को नाम, ठेगाना र विवरण।',
      'Gebruikers & rollen': 'प्रयोगकर्ता र भूमिका', 'Wie mag welke module gebruiken (eigenaar, keuken, zaal).': 'कसले कुन मोड्युल प्रयोग गर्न सक्छ (मालिक, भान्सा, हल)।',
      'Beveiliging': 'सुरक्षा', 'Pincodes, toegang en sessiebeheer.': 'पिन कोड, पहुँच र सत्र व्यवस्थापन।',
      'Offline & synchronisatie': 'अफलाइन र सिंक', 'App werkt offline tijdens service en synct nadien.': 'एप सेवाको समयमा अफलाइन काम गर्छ र पछि सिंक हुन्छ।',
      'Over Kosmopoliet OS': 'Kosmopoliet OS बारे', 'Versie 0.2 - backbone + klantmenu. Plantaardig, altijd bereikbaar.': 'संस्करण 0.2 - मेरुदण्ड + ग्राहक मेनु। वनस्पतिजन्य, सधैँ उपलब्ध।',
      'plant based eetcafé - Brugge': 'वनस्पतिजन्य इटकाफे - ब्रुज',
      'Tafelnummer': 'टेबल नम्बर', '— verplicht': '— अनिवार्य', 'verplicht': 'अनिवार्य', 'Ga verder': 'अगाडि बढ्नुहोस्', 'Bevestig': 'पुष्टि गर्नुहोस्',
      'Vul je tafelnummer in om verder te gaan.': 'अगाडि बढ्न आफ्नो टेबल नम्बर लेख्नुहोस्।',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'कृपया मान्य टेबल नम्बर लेख्नुहोस्।',
      'Onjuiste personeelscode.': 'गलत कर्मचारी कोड।',
      'Mijn keuze': 'मेरो छनोट', 'Bestellen': 'अर्डर गर्नुहोस्', 'Vraag de rekening': 'बिल माग्नुहोस्', 'Totaal': 'कुल', 'Bestelling': 'अर्डर', 'Nog geen bevestigde bestelling.': 'अझै पुष्टि भएको अर्डर छैन।', 'De bediening is verwittigd': 'कर्मचारीलाई सूचित गरियो', 'Leegmaken': 'खाली गर्नुहोस्',
      'Gedeeld met iedereen aan jouw tafel': 'तपाईंको टेबलका सबैसँग साझा',
      'Allergenen': 'एलर्जेन', 'Dranksuggestie': 'पेय सुझाव', 'Kies': 'छान्नुहोस्',
      'Geen van de 14 wettelijke allergenen gemeld': '१४ कानुनी एलर्जेनमध्ये कुनै पनि उल्लेख गरिएको छैन',
      'Tafel': 'टेबल', 'Personeel': 'कर्मचारी', 'Bestelling doorgegeven aan tafel': 'टेबलमा अर्डर पठाइयो',
      'Je mandje is nog leeg.': 'तपाईंको टोकरी अझै खाली छ।', 'Kies gerechten uit de kaart.': 'मेनुबाट परिकार छान्नुहोस्।',
      'Nog geen categorieën. Voeg ze toe in de backend.': 'अझै कोटि छैन। ब्याकइन्डमा थप्नुहोस्।',
      'Nog geen gerechten in deze categorie.': 'यो कोटिमा अझै परिकार छैन।',
      'Opmerking (max 20)': 'टिप्पणी (बढीमा 20)', 'Google Translate': 'Google Translate', 'Meer talen': 'थप भाषा', 'Taal / Language': 'भाषा / Language', 'Sluiten': 'बन्द गर्नुहोस्',
      'Gluten': 'ग्लुटेन', 'Schaaldieren': 'क्रस्टेसियन', 'Eieren': 'अन्डा', 'Vis': 'माछा', 'Pinda': 'बदाम',
      'Soja': 'सोया', 'Melk': 'दूध', 'Noten': 'नट', 'Selderij': 'सेलेरी', 'Mosterd': 'तोरी',
      'Sesam': 'तिल', 'Sulfiet': 'सल्फाइट', 'Lupine': 'ल्युपिन', 'Weekdieren': 'मोलस्क'
    },
    en: {
      // ---- profiel / clearance ----
      'Mijn profiel': 'My profile', 'Je eigen aanmeldnaam en wachtwoord aanpassen.': 'Change your own login name and password.',
      'Clearance & rollen': 'Clearance & roles', 'Beheren': 'Manage', 'Rollen van teamleden': 'Team member roles',
      'Rollen toewijzen en toegangsniveaus per module/onderdeel instellen.': 'Assign roles and set access levels per module/section.',
      'Pas je eigen aanmeldnaam en wachtwoord aan.': 'Change your own login name and password.', 'Profiel opgeslagen': 'Profile saved',
      // ---- login / gebruikers ----
      'Aanmelden': 'Sign in', 'Gebruiker': 'User', 'Wachtwoord': 'Password', 'Onjuist wachtwoord.': 'Incorrect password.',
      'Afmelden': 'Sign out', 'Aangemeld als': 'Signed in as', 'niet aangemeld': 'not signed in', 'Enkel voor management': 'Management only',
      'Teamleden & toegang': 'Team members & access', 'Teamlid toevoegen': 'Add team member', 'Nieuw teamlid': 'New team member', 'wachtwoord': 'password',
      'Beheer teamleden en hun toegangsniveau (help, staff, management). Wijzigingen synchroniseren naar alle toestellen.': 'Manage team members and their access level (help, staff, management). Changes sync to all devices.',
      'Profielen, functies, toegang en wachtwoorden van je crew (enkel management).': 'Profiles, roles, access and passwords of your crew (management only).',
      // ---- F&B rekenmodule ----
      'Kaartrecepten': 'Menu recipes', 'Basisrecepten': 'Base recipes', 'Ingrediënten': 'Ingredients', 'Marge-analyse': 'Margin analysis',
      'Bewerk': 'Edit', 'Kopie': 'Copy', 'Print / PDF': 'Print / PDF', 'Productieblad printen': 'Print production sheet',
      'Nieuw basisrecept': 'New base recipe', 'Nieuw kaartrecept': 'New menu recipe', 'Basisrecept bewerken': 'Edit base recipe', 'Kaartrecept bewerken': 'Edit menu recipe',
      'Naam': 'Name', 'Naamloos': 'Untitled', 'Foto': 'Photo', 'Menu-foto': 'Menu photo', 'Leverancier': 'Supplier',
      'Productgroep': 'Product group', 'Productgroep (intern)': 'Product group (internal)', 'Extra info': 'Extra info',
      'Korte omschrijving': 'Short description', 'Uitgebreide omschrijving': 'Full description', 'Werkwijze NL': 'Method NL', 'Procedure EN': 'Method EN', 'Werktijd (min)': 'Work time (min)',
      'Btw': 'VAT', 'Btw %': 'VAT %', 'Aantal porties': 'Number of portions', 'Begingewicht (kg/lt)': 'Start weight (kg/l)', 'Eindgewicht (na waste)': 'End weight (after waste)', 'Eindgewicht': 'End weight',
      'Gekocht gewicht (kg/lt)': 'Purchased weight (kg/l)', 'Gewicht per portie (kg/lt)': 'Weight per portion (kg/l)', 'Gewicht per portie': 'Weight per portion',
      'Kook/bakfactor': 'Cook/bake factor', 'Kook/bak begingewicht': 'Cook/bake start weight', 'Gepland gewicht na KBF': 'Planned weight after CBF', 'Opbrengst na KBF': 'Yield after CBF',
      'Totaal gepland gewicht': 'Total planned weight', 'Totaal gewicht (voor koken)': 'Total weight (before cooking)',
      'Kostprijs per kg (foodcost)': 'Cost price per kg (food cost)', 'Kostprijs per kg': 'Cost price per kg', 'Foodcost + arbeid per kg': 'Food cost + labour per kg',
      'Arbeid totaal': 'Labour total', 'Arbeidskost totaal': 'Labour cost total', 'Doel-foodcost % (voor prijssuggestie)': 'Target food cost % (for price suggestion)', 'Gesuggereerde prijs incl.': 'Suggested price incl.',
      'Verkoop excl. btw': 'Sales excl. VAT', 'Verkoop incl. btw': 'Sales incl. VAT', 'Verkoopprijs excl. btw': 'Sales price excl. VAT', 'Verkoopprijs incl. btw': 'Sales price incl. VAT',
      'Extra kosten': 'Extra costs', 'Extra kosten excl. btw': 'Extra costs excl. VAT',
      'F&B cost %': 'F&B cost %', 'F&B cost per portie': 'F&B cost per portion', 'F&B cost/portie': 'F&B cost/portion',
      'Totale F&B cost %': 'Total F&B cost %', 'Totale F&B cost per portie': 'Total F&B cost per portion', 'Totale F&B cost/portie': 'Total F&B cost/portion', 'Totale foodcost %': 'Total food cost %',
      'Marge per portie (excl.)': 'Margin per portion (excl.)', 'Marge/portie': 'Margin/portion', 'Operationeel resultaat %': 'Operating result %', 'Personeelskost %': 'Labour cost %', 'Personeelskost per portie': 'Labour cost per portion',
      'Gepubliceerd in het klantmenu.': 'Published in the guest menu.', 'Menukaart niet beschikbaar.': 'Menu not available.', 'Sta pop-ups toe om te printen.': 'Allow pop-ups to print.', 'Sta pop-ups toe.': 'Allow pop-ups.', 'Slaatje niet meegerekend.': 'Side salad not included.',
      // ---- hub / shell ----
      'Online - gesynct': 'Online - synced', 'Offline - lokaal actief': 'Offline - working locally',
      'Openen': 'Open', 'Binnenkort': 'Soon', 'Terug': 'Back', 'Bewerken': 'Edit', 'Opslaan': 'Save',
      // ---- module names ----
      'KosmoKrew': 'KosmoKrew', 'Keukenmanagement': 'Kitchen management', 'Bar/zaalmanagement': 'Bar/floor management',
      'F&B / Menu Engineering': 'F&B / Menu Engineering', 'Business Management': 'Business Management',
      'Marketing Management': 'Marketing Management', 'Housekeeping / Leveranciers': 'Housekeeping / Suppliers', 'Settings': 'Settings',
      // ---- taglines ----
      'Personeel & team': 'Staff & team', 'Keuken & productie': 'Kitchen & production', 'Bar & bediening': 'Bar & service',
      'Menu & marges': 'Menu & margins', 'Cijfers & sturing': 'Numbers & steering', 'Bereik & gasten': 'Reach & guests',
      'Onderhoud & inkoop': 'Maintenance & purchasing', 'Instellingen': 'Settings',
      // ---- module descriptions ----
      'Je crew op een plek: roosters, uren, onboarding en interne communicatie voor de hele KosmoKrew.': 'Your crew in one place: rosters, hours, onboarding and internal communication for the whole KosmoKrew.',
      'Alles wat achter de pass gebeurt: mise en place, tickets, voorraad, recepten en voedselveiligheid.': 'Everything behind the pass: mise en place, tickets, stock, recipes and food safety.',
      'De frontlinie van de service: reserveringen, tafelplan, bestellingen, barvoorraad en afrekenen.': 'The service front line: reservations, floor plan, orders, bar stock and checkout.',
      'De kern: bouw je plantaardige kaart, bereken foodcost en marges, analyseer wat verkoopt.': 'The core: build your plant-based menu, calculate food cost and margins, analyse what sells.',
      'Het overzicht voor de eigenaar: KPI-dashboard, omzet, boekhouding, cashflow en doelen.': 'The owner overview: KPI dashboard, revenue, bookkeeping, cash flow and goals.',
      'Vul je zaal: campagnes, social media, reviews, nieuwsbrief en loyaliteit voor terugkerende gasten.': 'Fill your venue: campaigns, social media, reviews, newsletter and loyalty for returning guests.',
      'De achtergrond die alles laat draaien: schoonmaak, onderhoud, leveranciers, inkoop en duurzaamheid.': 'The background that keeps it all running: cleaning, maintenance, suppliers, purchasing and sustainability.',
      'Beheer je account, gebruikers, thema, menu-visuals en offline-instellingen van Kosmopoliet OS.': 'Manage your account, users, theme, menu visuals and offline settings of Kosmopoliet OS.',
      // ---- kosmokrew ----
      'Teamleden': 'Team members', 'Profielen, functies en contactgegevens van je crew.': 'Profiles, roles and contact details of your crew.',
      'Roosters': 'Rosters', 'Diensten plannen, ruilen en publiceren per week.': 'Plan, swap and publish shifts per week.',
      'Uren & loon': 'Hours & pay', 'Klok-in/klok-uit, gewerkte uren en loonoverzicht.': 'Clock-in/out, worked hours and pay overview.',
      'Onboarding': 'Onboarding', 'Nieuwe medewerkers, checklists en trainingen.': 'New staff, checklists and training.',
      'Communicatie': 'Communication', 'Interne mededelingen, shift-notities en briefings.': 'Internal notices, shift notes and briefings.',
      'Beschikbaarheid': 'Availability', 'Verlof, ziekmeldingen en beschikbaarheid beheren.': 'Manage leave, sick reports and availability.',
      'Menu': 'Menu', 'Open het klant-bestelplatform (QR / URL) voor de gasten.': 'Open the guest ordering platform (QR / URL).',
      // ---- keuken ----
      'Mise en place': 'Mise en place', 'Voorbereidingslijsten en prep per shift.': 'Prep lists per shift.',
      'Service': 'Service', 'Live keukentickets per gang - open het servicesysteem (keukenkant).': 'Live kitchen tickets per course - open the service system (kitchen side).',
      'Items en categorieen keuken': 'Kitchen items & categories', 'Beheer keuken-categorieen en gerechten voor de klantkaart.': 'Manage kitchen categories and dishes for the guest menu.',
      'Bestellingen en voorraad keuken': 'Kitchen orders & stock', 'Ingredienten bestellen, tellingen en minimumniveaus.': 'Order ingredients, counts and minimum levels.',
      'Verspilling': 'Waste', 'Weggooiregistratie en foodwaste-analyse.': 'Waste logging and food-waste analysis.',
      'Menu klant': 'Guest menu', 'Open de digitale klantkaart (QR / URL) die gasten zien.': 'Open the digital guest menu (QR / URL) that guests see.',
      'Tafelplan': 'Floor plan', 'Zaalindeling en tafelstatus (gedeeld met de zaal).': 'Floor layout and table status (shared with the floor).',
      'Zaalindeling, tafelstatus en capaciteit.': 'Floor layout, table status and capacity.',
      'HACCP & allergenen': 'HACCP & allergens', 'HACCP en allergenen': 'HACCP & allergens',
      'Temperatuurlogs, hygiene en allergiekaart.': 'Temperature logs, hygiene and allergen chart.',
      'Hygiene, temperatuurlogs en allergenenkaart voor de zaal.': 'Hygiene, temperature logs and allergen chart for the floor.',
      // ---- barzaal ----
      'Voorbereiding': 'Preparation', 'Mise en place voor de zaal: opdek, glazen en klaarzetten voor service.': 'Mise en place for the floor: setting tables, glasses and prep for service.',
      'Bestellingen bevestigen en doorsturen - open het servicesysteem (bar/zaalkant).': 'Confirm and forward orders - open the service system (bar/floor side).',
      'Items en categorieen bar': 'Bar items & categories', 'Beheer dranken-categorieen en items voor de klantkaart.': 'Manage drink categories and items for the guest menu.',
      'Bestellingen en voorraad bar': 'Bar orders & stock', 'Dranken bestellen, kegs en voorraadtellingen.': 'Order drinks, kegs and stock counts.',
      'Dagafsluiting': 'Day closing', 'Daghistoriek & Z-rapport - snelle toegang tot alles van vandaag.': 'Day history & Z-report - quick access to everything today.',
      'Reserveringen': 'Reservations', 'Boekingen, wachtlijst en no-shows.': 'Bookings, waitlist and no-shows.',
      // ---- F&B module ----
      'Menukaart (alle categorieen)': 'Menu (all categories)',
      'Recepten': 'Recipes', 'F&B rekenmodule': 'F&B calculator', 'Ingredienten, basis- en kaartrecepten met kostprijs en marges.': 'Ingredients, base and menu recipes with cost price and margins.',
      'F&B cost analyse': 'F&B cost analysis', 'Per kaartitem: prijs, btw, netto omzet, F&B-cost, geschatte arbeid, herkomst en opmerkingen om weg te werken.': 'Per menu item: price, VAT, net revenue, F&B cost, estimated labour, source and remarks to resolve.', 'Foodcost': 'Food cost', 'Ingredientkosten en cost-percentage berekenen.': 'Calculate ingredient costs and cost percentage.',
      'Menu-analyse': 'Menu analysis', 'Sterren, puzzels, workhorses & dogs.': 'Stars, puzzles, workhorses & dogs.',
      'Klantmenu (QR)': 'Guest menu (QR)', 'Open de digitale kaart die gasten via QR/URL zien.': 'Open the digital menu guests see via QR/URL.',
      'Seizoen & specials': 'Season & specials', 'Wisselende gerechten en dagsuggesties.': 'Rotating dishes and daily specials.',
      // ---- business ----
      'Dashboard & KPI': 'Dashboard & KPI', 'Live kerncijfers van je zaak in een oogopslag.': 'Live key figures of your business at a glance.',
      'Omzet & rapporten': 'Revenue & reports', 'Dag-, week- en maandrapporten.': 'Daily, weekly and monthly reports.',
      'Balans': 'Balance', 'Wat er binnenkomt en wat eruit gaat: omzet, kosten en saldo, met de btw apart — per periode en per maand.': 'What comes in and what goes out: revenue, costs and balance, with VAT separate — per period and per month.', 'Boekhouding': 'Bookkeeping', 'Facturen, kosten en btw-overzicht.': 'Invoices, costs and VAT overview.',
      'Cashflow': 'Cash flow', 'Inkomsten, uitgaven en liquiditeit.': 'Income, expenses and liquidity.',
      'Doelen': 'Goals', 'Targets stellen en voortgang volgen.': 'Set targets and track progress.',
      'Rentabiliteit': 'Profitability', 'Marges, break-even en winstgevendheid.': 'Margins, break-even and profitability.',
      // ---- marketing ----
      'Campagnes': 'Campaigns', 'Acties en promoties plannen en meten.': 'Plan and measure actions and promotions.',
      'Social media': 'Social media', 'Posts plannen voor Instagram & Facebook.': 'Schedule posts for Instagram & Facebook.',
      'Reviews': 'Reviews', 'Google & TripAdvisor beoordelingen beheren.': 'Manage Google & TripAdvisor reviews.',
      'Nieuwsbrief': 'Newsletter', 'E-mailcampagnes naar je gastenbestand.': 'Email campaigns to your guest base.',
      'Loyaliteit': 'Loyalty', 'Spaarkaart en vaste-gastenprogramma.': 'Loyalty card and regulars programme.',
      'Gastenbestand': 'Guest base', 'CRM: contacten en gastvoorkeuren.': 'CRM: contacts and guest preferences.',
      // ---- housekeeping ----
      'Schoonmaak': 'Cleaning', 'Schoonmaakschemas en afvinklijsten.': 'Cleaning schedules and checklists.',
      'Onderhoud': 'Maintenance', 'Reparaties en technisch onderhoud opvolgen.': 'Track repairs and technical maintenance.',
      'Leveranciers': 'Suppliers', 'Contacten, contracten en levervoorwaarden.': 'Contacts, contracts and delivery terms.',
      'Inkoop & bestellingen': 'Purchasing & orders', 'Bestellijsten en leveringen plannen.': 'Plan order lists and deliveries.',
      'Afval & duurzaamheid': 'Waste & sustainability', 'Afvalstromen en groene doelen.': 'Waste streams and green goals.',
      'Voorraad centraal': 'Central stock', 'Overkoepelend voorraadoverzicht.': 'Overarching stock overview.',
      // ---- settings ----
      'Thema': 'Theme', 'Kies licht of donker, of laat de app je systeem volgen.': 'Choose light or dark, or let the app follow your system.',
      'Licht': 'Light', 'Donker': 'Dark',
      'Grote knoppen': 'Large buttons', 'Extra grote tikdoelen voor gebruik op tablet tijdens service.': 'Extra large tap targets for tablet use during service.',
      'Personeelscode': 'Staff code', 'Code voor tafel 0 (personeel, gratis) in het klantmenu. Tafel 0 = personeelsbestelling, rekening € 0.': 'Code for table 0 (staff, free) in the guest menu. Table 0 = staff order, bill € 0.',
      'Menu visual settings': 'Menu visual settings', 'Hero-foto, logo, naam en disclaimer van het klantmenu aanpassen.': 'Adjust hero photo, logo, name and disclaimer of the guest menu.',
      'Zaakprofiel': 'Business profile', 'Naam, adres en gegevens van Kosmopoliet Eetcafe.': 'Name, address and details of Kosmopoliet Eetcafe.',
      'Gebruikers & rollen': 'Users & roles', 'Wie mag welke module gebruiken (eigenaar, keuken, zaal).': 'Who may use which module (owner, kitchen, floor).',
      'Beveiliging': 'Security', 'Pincodes, toegang en sessiebeheer.': 'PIN codes, access and session management.',
      'Offline & synchronisatie': 'Offline & sync', 'App werkt offline tijdens service en synct nadien.': 'App works offline during service and syncs afterwards.',
      'Over Kosmopoliet OS': 'About Kosmopoliet OS', 'Versie 0.2 - backbone + klantmenu. Plantaardig, altijd bereikbaar.': 'Version 0.2 - backbone + guest menu. Plant-based, always available.',
      // ---- customer menu ----
      'plant based eetcafé - Brugge': 'plant based eatery - Bruges',
      'verplicht': 'required', 'Ga verder': 'Continue', 'Bevestig': 'Confirm',
      'Vul je tafelnummer in om verder te gaan.': 'Enter your table number to continue.',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'Please enter a valid table number.',
      'Onjuiste personeelscode.': 'Incorrect staff code.',
      'Mijn keuze': 'My choice', 'Bestellen': 'Order', 'Vraag de rekening': 'Request the bill', 'Totaal': 'Total', 'Bestelling': 'Order', 'Nog geen bevestigde bestelling.': 'No confirmed order yet.', 'De bediening is verwittigd': 'Staff has been notified', 'Leegmaken': 'Clear',
      'Gedeeld met iedereen aan jouw tafel': 'Shared with everyone at your table',
      'Allergenen': 'Allergens', 'Dranksuggestie': 'Drink suggestion', 'Kies': 'Choose',
      'Geen van de 14 wettelijke allergenen gemeld': 'None of the 14 legal allergens reported',
      'Tafel': 'Table', 'Personeel': 'Staff', 'Bestelling doorgegeven aan tafel': 'Order sent to table',
      'Je mandje is nog leeg.': 'Your basket is still empty.', 'Kies gerechten uit de kaart.': 'Pick dishes from the menu.',
      'Nog geen categorieën. Voeg ze toe in de backend.': 'No categories yet. Add them in the backend.',
      'Nog geen gerechten in deze categorie.': 'No dishes in this category yet.',
      // allergens
      'Gluten': 'Gluten', 'Schaaldieren': 'Crustaceans', 'Eieren': 'Eggs', 'Vis': 'Fish', 'Pinda': 'Peanut',
      'Soja': 'Soy', 'Melk': 'Milk', 'Noten': 'Nuts', 'Selderij': 'Celery', 'Mosterd': 'Mustard',
      'Sesam': 'Sesame', 'Sulfiet': 'Sulphite', 'Lupine': 'Lupin', 'Weekdieren': 'Molluscs'
    },
    pt: {
      // ---- profiel / clearance ----
      'Mijn profiel': 'Meu perfil', 'Je eigen aanmeldnaam en wachtwoord aanpassen.': 'Altere o seu nome de acesso e a senha.',
      'Clearance & rollen': 'Acessos & funções', 'Beheren': 'Gerir', 'Rollen van teamleden': 'Funções da equipe',
      'Rollen toewijzen en toegangsniveaus per module/onderdeel instellen.': 'Atribua funções e defina níveis de acesso por módulo/seção.',
      'Pas je eigen aanmeldnaam en wachtwoord aan.': 'Altere o seu nome de acesso e a senha.', 'Profiel opgeslagen': 'Perfil guardado',
      // ---- login / gebruikers ----
      'Aanmelden': 'Entrar', 'Gebruiker': 'Usuário', 'Wachtwoord': 'Senha', 'Onjuist wachtwoord.': 'Senha incorreta.',
      'Afmelden': 'Sair', 'Aangemeld als': 'Conectado como', 'niet aangemeld': 'não conectado', 'Enkel voor management': 'Apenas gerência',
      'Teamleden & toegang': 'Equipe & acesso', 'Teamlid toevoegen': 'Adicionar membro', 'Nieuw teamlid': 'Novo membro', 'wachtwoord': 'senha',
      'Beheer teamleden en hun toegangsniveau (help, staff, management). Wijzigingen synchroniseren naar alle toestellen.': 'Gerencie a equipe e o nível de acesso (help, staff, management). As alterações sincronizam em todos os dispositivos.',
      'Profielen, functies, toegang en wachtwoorden van je crew (enkel management).': 'Perfis, funções, acesso e senhas da equipe (apenas gerência).',
      // ---- F&B rekenmodule ----
      'Kaartrecepten': 'Receitas do menu', 'Basisrecepten': 'Receitas base', 'Ingrediënten': 'Ingredientes', 'Marge-analyse': 'Análise de margem',
      'Bewerk': 'Editar', 'Kopie': 'Copiar', 'Print / PDF': 'Imprimir / PDF', 'Productieblad printen': 'Imprimir ficha de produção',
      'Nieuw basisrecept': 'Nova receita base', 'Nieuw kaartrecept': 'Nova receita de menu', 'Basisrecept bewerken': 'Editar receita base', 'Kaartrecept bewerken': 'Editar receita de menu',
      'Naam': 'Nome', 'Naamloos': 'Sem nome', 'Foto': 'Foto', 'Menu-foto': 'Foto do menu', 'Leverancier': 'Fornecedor',
      'Productgroep': 'Grupo de produtos', 'Productgroep (intern)': 'Grupo de produtos (interno)', 'Extra info': 'Info extra',
      'Korte omschrijving': 'Descrição curta', 'Uitgebreide omschrijving': 'Descrição completa', 'Werkwijze NL': 'Método NL', 'Procedure EN': 'Método EN', 'Werktijd (min)': 'Tempo de trabalho (min)',
      'Btw': 'IVA', 'Btw %': 'IVA %', 'Aantal porties': 'Número de porções', 'Begingewicht (kg/lt)': 'Peso inicial (kg/l)', 'Eindgewicht (na waste)': 'Peso final (após perda)', 'Eindgewicht': 'Peso final',
      'Gekocht gewicht (kg/lt)': 'Peso comprado (kg/l)', 'Gewicht per portie (kg/lt)': 'Peso por porção (kg/l)', 'Gewicht per portie': 'Peso por porção',
      'Kook/bakfactor': 'Fator de cozimento', 'Kook/bak begingewicht': 'Peso inicial de cozimento', 'Gepland gewicht na KBF': 'Peso planejado após FC', 'Opbrengst na KBF': 'Rendimento após FC',
      'Totaal gepland gewicht': 'Peso planejado total', 'Totaal gewicht (voor koken)': 'Peso total (antes de cozinhar)',
      'Kostprijs per kg (foodcost)': 'Custo por kg (food cost)', 'Kostprijs per kg': 'Custo por kg', 'Foodcost + arbeid per kg': 'Food cost + mão de obra por kg',
      'Arbeid totaal': 'Mão de obra total', 'Arbeidskost totaal': 'Custo de mão de obra total', 'Doel-foodcost % (voor prijssuggestie)': 'Food cost alvo % (para sugestão de preço)', 'Gesuggereerde prijs incl.': 'Preço sugerido incl.',
      'Verkoop excl. btw': 'Venda sem IVA', 'Verkoop incl. btw': 'Venda com IVA', 'Verkoopprijs excl. btw': 'Preço de venda sem IVA', 'Verkoopprijs incl. btw': 'Preço de venda com IVA',
      'Extra kosten': 'Custos extras', 'Extra kosten excl. btw': 'Custos extras sem IVA',
      'F&B cost %': 'Custo F&B %', 'F&B cost per portie': 'Custo F&B por porção', 'F&B cost/portie': 'Custo F&B/porção',
      'Totale F&B cost %': 'Custo F&B total %', 'Totale F&B cost per portie': 'Custo F&B total por porção', 'Totale F&B cost/portie': 'Custo F&B total/porção', 'Totale foodcost %': 'Food cost total %',
      'Marge per portie (excl.)': 'Margem por porção (sem IVA)', 'Marge/portie': 'Margem/porção', 'Operationeel resultaat %': 'Resultado operacional %', 'Personeelskost %': 'Custo de pessoal %', 'Personeelskost per portie': 'Custo de pessoal por porção',
      'Gepubliceerd in het klantmenu.': 'Publicado no menu do cliente.', 'Menukaart niet beschikbaar.': 'Menu não disponível.', 'Sta pop-ups toe om te printen.': 'Permita pop-ups para imprimir.', 'Sta pop-ups toe.': 'Permita pop-ups.', 'Slaatje niet meegerekend.': 'Salada não incluída.',
      'Online - gesynct': 'Online - sincronizado', 'Offline - lokaal actief': 'Offline - ativo localmente',
      'Openen': 'Abrir', 'Binnenkort': 'Em breve', 'Terug': 'Voltar', 'Bewerken': 'Editar', 'Opslaan': 'Guardar',
      'KosmoKrew': 'KosmoKrew', 'Keukenmanagement': 'Gestão de cozinha', 'Bar/zaalmanagement': 'Gestão de bar/salão',
      'F&B / Menu Engineering': 'F&B / Menu Engineering', 'Business Management': 'Gestão do negócio',
      'Marketing Management': 'Gestão de marketing', 'Housekeeping / Leveranciers': 'Limpeza / Fornecedores', 'Settings': 'Configurações',
      'Personeel & team': 'Pessoal & equipe', 'Keuken & productie': 'Cozinha & produção', 'Bar & bediening': 'Bar & atendimento',
      'Menu & marges': 'Cardápio & margens', 'Cijfers & sturing': 'Números & gestão', 'Bereik & gasten': 'Alcance & clientes',
      'Onderhoud & inkoop': 'Manutenção & compras', 'Instellingen': 'Configurações',
      'Je crew op een plek: roosters, uren, onboarding en interne communicatie voor de hele KosmoKrew.': 'A sua equipe num só lugar: escalas, horas, integração e comunicação interna para toda a KosmoKrew.',
      'Alles wat achter de pass gebeurt: mise en place, tickets, voorraad, recepten en voedselveiligheid.': 'Tudo o que acontece na cozinha: mise en place, comandas, estoque, receitas e segurança alimentar.',
      'De frontlinie van de service: reserveringen, tafelplan, bestellingen, barvoorraad en afrekenen.': 'A linha de frente do serviço: reservas, plano de mesas, pedidos, estoque do bar e fecho de conta.',
      'De kern: bouw je plantaardige kaart, bereken foodcost en marges, analyseer wat verkoopt.': 'O núcleo: monte o seu cardápio vegetal, calcule custo e margens, analise o que vende.',
      'Het overzicht voor de eigenaar: KPI-dashboard, omzet, boekhouding, cashflow en doelen.': 'A visão do dono: painel de KPI, receita, contabilidade, fluxo de caixa e metas.',
      'Vul je zaal: campagnes, social media, reviews, nieuwsbrief en loyaliteit voor terugkerende gasten.': 'Encha o seu salão: campanhas, redes sociais, avaliações, newsletter e fidelidade.',
      'De achtergrond die alles laat draaien: schoonmaak, onderhoud, leveranciers, inkoop en duurzaamheid.': 'O que faz tudo funcionar: limpeza, manutenção, fornecedores, compras e sustentabilidade.',
      'Beheer je account, gebruikers, thema, menu-visuals en offline-instellingen van Kosmopoliet OS.': 'Gerencie conta, usuários, tema, visuais do menu e configurações offline do Kosmopoliet OS.',
      'Teamleden': 'Membros da equipe', 'Profielen, functies en contactgegevens van je crew.': 'Perfis, funções e contatos da equipe.',
      'Roosters': 'Escalas', 'Diensten plannen, ruilen en publiceren per week.': 'Planejar, trocar e publicar turnos por semana.',
      'Uren & loon': 'Horas & salário', 'Klok-in/klok-uit, gewerkte uren en loonoverzicht.': 'Entrada/saída, horas trabalhadas e resumo salarial.',
      'Onboarding': 'Integração', 'Nieuwe medewerkers, checklists en trainingen.': 'Novos funcionários, checklists e treinamentos.',
      'Communicatie': 'Comunicação', 'Interne mededelingen, shift-notities en briefings.': 'Avisos internos, notas de turno e briefings.',
      'Beschikbaarheid': 'Disponibilidade', 'Verlof, ziekmeldingen en beschikbaarheid beheren.': 'Gerir férias, faltas e disponibilidade.',
      'Menu': 'Menu', 'Open het klant-bestelplatform (QR / URL) voor de gasten.': 'Abrir a plataforma de pedidos (QR / URL) para os clientes.',
      'Mise en place': 'Mise en place', 'Voorbereidingslijsten en prep per shift.': 'Listas de preparo por turno.',
      'Service': 'Serviço', 'Live keukentickets per gang - open het servicesysteem (keukenkant).': 'Comandas ao vivo por etapa - abrir o sistema de serviço (cozinha).',
      'Items en categorieen keuken': 'Itens e categorias cozinha', 'Beheer keuken-categorieen en gerechten voor de klantkaart.': 'Gerir categorias e pratos da cozinha para o menu.',
      'Bestellingen en voorraad keuken': 'Pedidos e estoque cozinha', 'Ingredienten bestellen, tellingen en minimumniveaus.': 'Pedir ingredientes, contagens e níveis mínimos.',
      'Verspilling': 'Desperdício', 'Weggooiregistratie en foodwaste-analyse.': 'Registro de descarte e análise de desperdício.',
      'Menu klant': 'Menu do cliente', 'Open de digitale klantkaart (QR / URL) die gasten zien.': 'Abrir o menu digital (QR / URL) que os clientes veem.',
      'Tafelplan': 'Plano de mesas', 'Zaalindeling en tafelstatus (gedeeld met de zaal).': 'Layout do salão e status das mesas (partilhado com o salão).',
      'Zaalindeling, tafelstatus en capaciteit.': 'Layout do salão, status das mesas e capacidade.',
      'HACCP & allergenen': 'HACCP & alérgenos', 'HACCP en allergenen': 'HACCP & alérgenos',
      'Temperatuurlogs, hygiene en allergiekaart.': 'Registros de temperatura, higiene e tabela de alérgenos.',
      'Hygiene, temperatuurlogs en allergenenkaart voor de zaal.': 'Higiene, registros de temperatura e tabela de alérgenos do salão.',
      'Voorbereiding': 'Preparação', 'Mise en place voor de zaal: opdek, glazen en klaarzetten voor service.': 'Mise en place do salão: montar mesas, copos e preparar o serviço.',
      'Bestellingen bevestigen en doorsturen - open het servicesysteem (bar/zaalkant).': 'Confirmar e encaminhar pedidos - abrir o sistema de serviço (bar/salão).',
      'Items en categorieen bar': 'Itens e categorias bar', 'Beheer dranken-categorieen en items voor de klantkaart.': 'Gerir categorias de bebidas e itens para o menu.',
      'Bestellingen en voorraad bar': 'Pedidos e estoque bar', 'Dranken bestellen, kegs en voorraadtellingen.': 'Pedir bebidas, barris e contagens de estoque.',
      'Dagafsluiting': 'Fecho do dia', 'Daghistoriek & Z-rapport - snelle toegang tot alles van vandaag.': 'Histórico do dia & relatório Z - acesso rápido a tudo de hoje.',
      'Reserveringen': 'Reservas', 'Boekingen, wachtlijst en no-shows.': 'Reservas, lista de espera e faltas.',
      'Menukaart (alle categorieen)': 'Cardápio (todas as categorias)',
      'Recepten': 'Receitas', 'F&B rekenmodule': 'Calculadora F&B', 'Ingredienten, basis- en kaartrecepten met kostprijs en marges.': 'Ingredientes, receitas base e de menu com custo e margens.',
      'F&B cost analyse': 'Análise de custo F&B', 'Per kaartitem: prijs, btw, netto omzet, F&B-cost, geschatte arbeid, herkomst en opmerkingen om weg te werken.': 'Por item do menu: preço, IVA, receita líquida, custo F&B, mão de obra estimada, origem e observações a resolver.', 'Foodcost': 'Custo dos alimentos', 'Ingredientkosten en cost-percentage berekenen.': 'Calcular custos de ingredientes e percentual de custo.',
      'Menu-analyse': 'Análise de menu', 'Sterren, puzzels, workhorses & dogs.': 'Estrelas, enigmas, cavalos de batalha & cães.',
      'Klantmenu (QR)': 'Menu do cliente (QR)', 'Open de digitale kaart die gasten via QR/URL zien.': 'Abrir o menu digital que os clientes veem por QR/URL.',
      'Seizoen & specials': 'Estação & especiais', 'Wisselende gerechten en dagsuggesties.': 'Pratos rotativos e sugestões do dia.',
      'Dashboard & KPI': 'Painel & KPI', 'Live kerncijfers van je zaak in een oogopslag.': 'Números-chave ao vivo do seu negócio num relance.',
      'Omzet & rapporten': 'Receita & relatórios', 'Dag-, week- en maandrapporten.': 'Relatórios diários, semanais e mensais.',
      'Balans': 'Balanço', 'Wat er binnenkomt en wat eruit gaat: omzet, kosten en saldo, met de btw apart — per periode en per maand.': 'O que entra e o que sai: receita, custos e saldo, com o IVA à parte — por período e por mês.', 'Boekhouding': 'Contabilidade', 'Facturen, kosten en btw-overzicht.': 'Faturas, custos e resumo de IVA.',
      'Cashflow': 'Fluxo de caixa', 'Inkomsten, uitgaven en liquiditeit.': 'Receitas, despesas e liquidez.',
      'Doelen': 'Metas', 'Targets stellen en voortgang volgen.': 'Definir metas e acompanhar o progresso.',
      'Rentabiliteit': 'Rentabilidade', 'Marges, break-even en winstgevendheid.': 'Margens, ponto de equilíbrio e lucratividade.',
      'Campagnes': 'Campanhas', 'Acties en promoties plannen en meten.': 'Planejar e medir ações e promoções.',
      'Social media': 'Redes sociais', 'Posts plannen voor Instagram & Facebook.': 'Agendar posts para Instagram & Facebook.',
      'Reviews': 'Avaliações', 'Google & TripAdvisor beoordelingen beheren.': 'Gerir avaliações do Google & TripAdvisor.',
      'Nieuwsbrief': 'Newsletter', 'E-mailcampagnes naar je gastenbestand.': 'Campanhas de e-mail para a sua base de clientes.',
      'Loyaliteit': 'Fidelidade', 'Spaarkaart en vaste-gastenprogramma.': 'Cartão de fidelidade e programa de clientes habituais.',
      'Gastenbestand': 'Base de clientes', 'CRM: contacten en gastvoorkeuren.': 'CRM: contatos e preferências dos clientes.',
      'Schoonmaak': 'Limpeza', 'Schoonmaakschemas en afvinklijsten.': 'Horários de limpeza e checklists.',
      'Onderhoud': 'Manutenção', 'Reparaties en technisch onderhoud opvolgen.': 'Acompanhar reparos e manutenção técnica.',
      'Leveranciers': 'Fornecedores', 'Contacten, contracten en levervoorwaarden.': 'Contatos, contratos e condições de entrega.',
      'Inkoop & bestellingen': 'Compras & pedidos', 'Bestellijsten en leveringen plannen.': 'Planejar listas de compras e entregas.',
      'Afval & duurzaamheid': 'Resíduos & sustentabilidade', 'Afvalstromen en groene doelen.': 'Fluxos de resíduos e metas verdes.',
      'Voorraad centraal': 'Estoque central', 'Overkoepelend voorraadoverzicht.': 'Visão geral do estoque.',
      'Thema': 'Tema', 'Kies licht of donker, of laat de app je systeem volgen.': 'Escolha claro ou escuro, ou deixe o app seguir o sistema.',
      'Licht': 'Claro', 'Donker': 'Escuro',
      'Grote knoppen': 'Botões grandes', 'Extra grote tikdoelen voor gebruik op tablet tijdens service.': 'Alvos de toque extra grandes para tablet durante o serviço.',
      'Personeelscode': 'Código de funcionário', 'Code voor tafel 0 (personeel, gratis) in het klantmenu. Tafel 0 = personeelsbestelling, rekening € 0.': 'Código para a mesa 0 (funcionários, grátis) no menu. Mesa 0 = pedido de funcionário, conta € 0.',
      'Menu visual settings': 'Visual do menu', 'Hero-foto, logo, naam en disclaimer van het klantmenu aanpassen.': 'Ajustar foto principal, logo, nome e aviso do menu do cliente.',
      'Zaakprofiel': 'Perfil do negócio', 'Naam, adres en gegevens van Kosmopoliet Eetcafe.': 'Nome, endereço e dados do Kosmopoliet Eetcafe.',
      'Gebruikers & rollen': 'Usuários & funções', 'Wie mag welke module gebruiken (eigenaar, keuken, zaal).': 'Quem pode usar cada módulo (dono, cozinha, salão).',
      'Beveiliging': 'Segurança', 'Pincodes, toegang en sessiebeheer.': 'Códigos PIN, acesso e gestão de sessões.',
      'Offline & synchronisatie': 'Offline & sincronização', 'App werkt offline tijdens service en synct nadien.': 'O app funciona offline durante o serviço e sincroniza depois.',
      'Over Kosmopoliet OS': 'Sobre o Kosmopoliet OS', 'Versie 0.2 - backbone + klantmenu. Plantaardig, altijd bereikbaar.': 'Versão 0.2 - estrutura + menu. Vegetal, sempre disponível.',
      'plant based eetcafé - Brugge': 'café vegetal - Bruges',
      'verplicht': 'obrigatório', 'Ga verder': 'Continuar', 'Bevestig': 'Confirmar',
      'Vul je tafelnummer in om verder te gaan.': 'Digite o número da mesa para continuar.',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'Por favor, insira um número de mesa válido.',
      'Onjuiste personeelscode.': 'Código de funcionário incorreto.',
      'Mijn keuze': 'Minha escolha', 'Bestellen': 'Pedir', 'Leegmaken': 'Limpar', 'Vraag de rekening': 'Pedir a conta', 'Totaal': 'Total', 'Bestelling': 'Pedido', 'Nog geen bevestigde bestelling.': 'Ainda sem pedido confirmado.', 'De bediening is verwittigd': 'A equipe foi avisada',
      'Gedeeld met iedereen aan jouw tafel': 'Compartilhado com todos na sua mesa',
      'Allergenen': 'Alérgenos', 'Dranksuggestie': 'Sugestão de bebida', 'Kies': 'Escolher',
      'Geen van de 14 wettelijke allergenen gemeld': 'Nenhum dos 14 alérgenos legais declarado',
      'Tafel': 'Mesa', 'Personeel': 'Funcionários', 'Bestelling doorgegeven aan tafel': 'Pedido enviado para a mesa',
      'Je mandje is nog leeg.': 'A sua cesta está vazia.', 'Kies gerechten uit de kaart.': 'Escolha pratos do menu.',
      'Nog geen categorieën. Voeg ze toe in de backend.': 'Ainda sem categorias. Adicione no backend.',
      'Nog geen gerechten in deze categorie.': 'Ainda sem pratos nesta categoria.',
      'Gluten': 'Glúten', 'Schaaldieren': 'Crustáceos', 'Eieren': 'Ovos', 'Vis': 'Peixe', 'Pinda': 'Amendoim',
      'Soja': 'Soja', 'Melk': 'Leite', 'Noten': 'Nozes', 'Selderij': 'Aipo', 'Mosterd': 'Mostarda',
      'Sesam': 'Gergelim', 'Sulfiet': 'Sulfitos', 'Lupine': 'Tremoço', 'Weekdieren': 'Moluscos'
    },
    fr: {
      'plant based eetcafé - Brugge': 'café végétal - Bruges',
      'Tafelnummer': 'Numéro de table',
      '— verplicht': '— requis',
      'verplicht': 'requis',
      'Ga verder': 'Continuer',
      'Bevestig': 'Confirmer',
      'Personeelscode': 'Code du personnel',
      'Vul je tafelnummer in om verder te gaan.': 'Entrez votre numéro de table pour continuer.',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'Veuillez saisir un numéro de table valide.',
      'Onjuiste personeelscode.': 'Code du personnel incorrect.',
      'Mijn keuze': 'Ma sélection',
      'Bestellen': 'Commander', 'Vraag de rekening': 'Demander l’addition', 'Totaal': 'Total', 'Bestelling': 'Commande', 'Nog geen bevestigde bestelling.': 'Aucune commande confirmée.', 'De bediening is verwittigd': 'Le personnel a été prévenu',
      'Leegmaken': 'Vider',
      'Gedeeld met iedereen aan jouw tafel': 'Partagé avec toute votre table',
      'Allergenen': 'Allergènes',
      'Dranksuggestie': 'Suggestion de boisson',
      'Kies': 'Choisir',
      'Geen van de 14 wettelijke allergenen gemeld': 'Aucun des 14 allergènes légaux signalé',
      'Tafel': 'Table',
      'Personeel': 'Personnel',
      'Je mandje is nog leeg.': 'Votre panier est vide.',
      'Kies gerechten uit de kaart.': 'Choisissez des plats dans le menu.',
      'Nog geen gerechten in deze categorie.': 'Aucun plat dans cette catégorie.',
      'Opmerking (max 20)': 'Remarque (max 20)',
      'Gluten': 'Gluten',
      'Schaaldieren': 'Crustacés',
      'Eieren': 'Œufs',
      'Vis': 'Poisson',
      'Pinda': 'Arachide',
      'Soja': 'Soja',
      'Melk': 'Lait',
      'Noten': 'Fruits à coque',
      'Selderij': 'Céleri',
      'Mosterd': 'Moutarde',
      'Sesam': 'Sésame',
      'Sulfiet': 'Sulfites',
      'Lupine': 'Lupin',
      'Weekdieren': 'Mollusques',
      'Google Translate': 'Google Translate',
      'Meer talen': 'Plus de langues',
      'Taal / Language': 'Langue / Language',
      'Sluiten': 'Fermer'
    },
    de: {
      'plant based eetcafé - Brugge': 'pflanzliches Café - Brügge',
      'Tafelnummer': 'Tischnummer',
      '— verplicht': '— erforderlich',
      'verplicht': 'erforderlich',
      'Ga verder': 'Weiter',
      'Bevestig': 'Bestätigen',
      'Personeelscode': 'Personalcode',
      'Vul je tafelnummer in om verder te gaan.': 'Geben Sie Ihre Tischnummer ein, um fortzufahren.',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'Bitte geben Sie eine gültige Tischnummer ein.',
      'Onjuiste personeelscode.': 'Falscher Personalcode.',
      'Mijn keuze': 'Meine Auswahl',
      'Bestellen': 'Bestellen', 'Vraag de rekening': 'Rechnung anfragen', 'Totaal': 'Summe', 'Bestelling': 'Bestellung', 'Nog geen bevestigde bestelling.': 'Noch keine bestätigte Bestellung.', 'De bediening is verwittigd': 'Das Personal wurde informiert',
      'Leegmaken': 'Leeren',
      'Gedeeld met iedereen aan jouw tafel': 'Mit allen an Ihrem Tisch geteilt',
      'Allergenen': 'Allergene',
      'Dranksuggestie': 'Getränkeempfehlung',
      'Kies': 'Wählen',
      'Geen van de 14 wettelijke allergenen gemeld': 'Keines der 14 gesetzlichen Allergene gemeldet',
      'Tafel': 'Tisch',
      'Personeel': 'Personal',
      'Je mandje is nog leeg.': 'Ihr Korb ist noch leer.',
      'Kies gerechten uit de kaart.': 'Wählen Sie Gerichte aus der Karte.',
      'Nog geen gerechten in deze categorie.': 'Noch keine Gerichte in dieser Kategorie.',
      'Opmerking (max 20)': 'Anmerkung (max. 20)',
      'Gluten': 'Gluten',
      'Schaaldieren': 'Krebstiere',
      'Eieren': 'Eier',
      'Vis': 'Fisch',
      'Pinda': 'Erdnuss',
      'Soja': 'Soja',
      'Melk': 'Milch',
      'Noten': 'Nüsse',
      'Selderij': 'Sellerie',
      'Mosterd': 'Senf',
      'Sesam': 'Sesam',
      'Sulfiet': 'Sulfite',
      'Lupine': 'Lupine',
      'Weekdieren': 'Weichtiere',
      'Google Translate': 'Google Translate',
      'Meer talen': 'Mehr Sprachen',
      'Taal / Language': 'Sprache / Language',
      'Sluiten': 'Schließen'
    },
    es: {
      'plant based eetcafé - Brugge': 'café vegetal - Brujas',
      'Tafelnummer': 'Número de mesa',
      '— verplicht': '— obligatorio',
      'verplicht': 'obligatorio',
      'Ga verder': 'Continuar',
      'Bevestig': 'Confirmar',
      'Personeelscode': 'Código de personal',
      'Vul je tafelnummer in om verder te gaan.': 'Introduzca su número de mesa para continuar.',
      'Gelieve een geldig tafelnummer in te voeren aub.': 'Introduzca un número de mesa válido, por favor.',
      'Onjuiste personeelscode.': 'Código de personal incorrecto.',
      'Mijn keuze': 'Mi selección',
      'Bestellen': 'Pedir', 'Vraag de rekening': 'Pedir la cuenta', 'Totaal': 'Total', 'Bestelling': 'Pedido', 'Nog geen bevestigde bestelling.': 'Aún no hay pedido confirmado.', 'De bediening is verwittigd': 'Se ha avisado al personal',
      'Leegmaken': 'Vaciar',
      'Gedeeld met iedereen aan jouw tafel': 'Compartido con todos en su mesa',
      'Allergenen': 'Alérgenos',
      'Dranksuggestie': 'Sugerencia de bebida',
      'Kies': 'Elegir',
      'Geen van de 14 wettelijke allergenen gemeld': 'Ninguno de los 14 alérgenos legales declarado',
      'Tafel': 'Mesa',
      'Personeel': 'Personal',
      'Je mandje is nog leeg.': 'Su cesta está vacía.',
      'Kies gerechten uit de kaart.': 'Elija platos del menú.',
      'Nog geen gerechten in deze categorie.': 'Aún no hay platos en esta categoría.',
      'Opmerking (max 20)': 'Nota (máx 20)',
      'Gluten': 'Gluten',
      'Schaaldieren': 'Crustáceos',
      'Eieren': 'Huevos',
      'Vis': 'Pescado',
      'Pinda': 'Cacahuete',
      'Soja': 'Soja',
      'Melk': 'Leche',
      'Noten': 'Frutos secos',
      'Selderij': 'Apio',
      'Mosterd': 'Mostaza',
      'Sesam': 'Sésamo',
      'Sulfiet': 'Sulfitos',
      'Lupine': 'Altramuces',
      'Weekdieren': 'Moluscos',
      'Google Translate': 'Google Translate',
      'Meer talen': 'Más idiomas',
      'Taal / Language': 'Idioma / Language',
      'Sluiten': 'Cerrar'
    }
  };

  /* ---- gastkaart (menu.html, website-menu.html, raam-menu.html): teksten in alle zes talen ----
     De gastpagina's laden enkel dit bestand, dus alles wat een gast kan zien moet hier staan. tests/vertaling.test.js bewaakt dat. */
  var GAST = {
    en: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'No categories yet. Add them in the backend.', 'Nog geen categorieën': 'No categories yet', 'Bestelling doorgegeven aan tafel': 'Order passed on to table',
      'Drankje toegevoegd': 'Drink added', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'Table {n} is not open yet. Ask the staff to activate your table.',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'is not open yet. Ask the staff to activate your table',
      'Bestellen lukte niet. Probeer opnieuw': 'Ordering failed. Please try again', 'Bestelling ophalen': 'Loading order',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'Your order appears here once it is confirmed', 'Vertaler vereist internet': 'Translator requires internet',
      'Data-laag niet geladen': 'Data layer not loaded', 'De kaart is nog leeg': 'The menu is still empty',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'This menu is for viewing only. You can order on site, at your table',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'Prices in euros, including VAT · Allergens? Ask the staff',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — more languages (internet', 'bv': 'e.g', 'Taal / Language': 'Language', 'Google Translate': 'Google Translate'
    },
    pt: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'Ainda sem categorias. Adicione-as no backend.', 'Nog geen categorieën': 'Ainda sem categorias', 'Bestelling doorgegeven aan tafel': 'Pedido enviado à mesa',
      'Drankje toegevoegd': 'Bebida adicionada', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'A mesa {n} ainda não está aberta. Peça à equipe para ativar a sua mesa.',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'ainda não está aberta. Peça à equipe para ativar a sua mesa',
      'Bestellen lukte niet. Probeer opnieuw': 'Não foi possível fazer o pedido. Tente novamente', 'Bestelling ophalen': 'Carregando pedido',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'O seu pedido aparece aqui assim que for confirmado', 'Vertaler vereist internet': 'O tradutor requer internet',
      'Data-laag niet geladen': 'Camada de dados não carregada', 'De kaart is nog leeg': 'O cardápio ainda está vazio',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'Este cardápio é apenas para consulta. Pode pedir no local, à mesa',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'Preços em euros, com IVA incluído · Alérgenos? Pergunte à equipe',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — mais idiomas (internet', 'bv': 'ex', 'Google Translate': 'Google Translate', 'Taal / Language': 'Idioma / Language'
    },
    ne: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'अझै कोटि छैन। ब्याकइन्डमा थप्नुहोस्।', 'Nog geen categorieën': 'अझै कोटि छैन', 'Bestelling doorgegeven aan tafel': 'अर्डर टेबलमा पठाइयो',
      'Drankje toegevoegd': 'पेय थपियो', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'टेबल {n} अझै खुलेको छैन। आफ्नो टेबल सक्रिय गर्न कर्मचारीलाई अनुरोध गर्नुहोस्।',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'अझै खुलेको छैन। आफ्नो टेबल सक्रिय गर्न कर्मचारीलाई अनुरोध गर्नुहोस्',
      'Bestellen lukte niet. Probeer opnieuw': 'अर्डर गर्न सकिएन। फेरि प्रयास गर्नुहोस्', 'Bestelling ophalen': 'अर्डर ल्याउँदै',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'तपाईंको अर्डर पुष्टि भएपछि यहाँ देखिन्छ', 'Vertaler vereist internet': 'अनुवादकलाई इन्टरनेट चाहिन्छ',
      'Data-laag niet geladen': 'डाटा तह लोड भएन', 'De kaart is nog leeg': 'मेनु अझै खाली छ',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'यो मेनु हेर्नका लागि मात्र हो। अर्डर ठाउँमै, टेबलमा गर्न सकिन्छ',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'मूल्य यूरोमा, भ्याट सहित · एलर्जेन? कर्मचारीलाई सोध्नुहोस्',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — थप भाषा (इन्टरनेट', 'bv': 'जस्तै', 'Google Translate': 'Google Translate'
    },
    fr: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'Pas encore de catégories. Ajoutez-les dans le backend.', 'Nog geen categorieën': 'Pas encore de catégories', 'Bestelling doorgegeven aan tafel': 'Commande transmise à la table',
      'Drankje toegevoegd': 'Boisson ajoutée', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'La table {n} n’est pas encore ouverte. Demandez au personnel d’activer votre table.',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'n’est pas encore ouverte. Demandez au personnel d’activer votre table',
      'Bestellen lukte niet. Probeer opnieuw': 'La commande a échoué. Veuillez réessayer', 'Bestelling ophalen': 'Chargement de la commande',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'Votre commande apparaît ici dès qu’elle est confirmée', 'Vertaler vereist internet': 'Le traducteur nécessite internet',
      'Data-laag niet geladen': 'Couche de données non chargée', 'De kaart is nog leeg': 'La carte est encore vide',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'Cette carte est à consulter uniquement. Vous pouvez commander sur place, à table',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'Prix en euros, TVA comprise · Allergènes ? Demandez au personnel',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — plus de langues (internet', 'bv': 'p. ex', 'Google Translate': 'Google Translate'
    },
    de: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'Noch keine Kategorien. Fügen Sie sie im Backend hinzu.', 'Nog geen categorieën': 'Noch keine Kategorien', 'Bestelling doorgegeven aan tafel': 'Bestellung an den Tisch weitergegeben',
      'Drankje toegevoegd': 'Getränk hinzugefügt', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'Tisch {n} ist noch nicht geöffnet. Bitten Sie das Personal, Ihren Tisch zu aktivieren.',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'ist noch nicht geöffnet. Bitten Sie das Personal, Ihren Tisch zu aktivieren',
      'Bestellen lukte niet. Probeer opnieuw': 'Bestellung fehlgeschlagen. Bitte versuchen Sie es erneut', 'Bestelling ophalen': 'Bestellung wird geladen',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'Ihre Bestellung erscheint hier, sobald sie bestätigt ist', 'Vertaler vereist internet': 'Der Übersetzer benötigt Internet',
      'Data-laag niet geladen': 'Datenschicht nicht geladen', 'De kaart is nog leeg': 'Die Karte ist noch leer',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'Diese Karte dient nur zur Ansicht. Bestellen können Sie vor Ort am Tisch',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'Preise in Euro, inkl. MwSt. · Allergene? Fragen Sie das Personal',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — weitere Sprachen (Internet', 'bv': 'z. B', 'Google Translate': 'Google Translate'
    },
    es: {
      'Nog geen categorieën. Voeg ze toe in de backend.': 'Aún no hay categorías. Añádelas en el backend.', 'Nog geen categorieën': 'Aún no hay categorías', 'Bestelling doorgegeven aan tafel': 'Pedido enviado a la mesa',
      'Drankje toegevoegd': 'Bebida añadida', 'Tafel {n} is nog niet geopend. Vraag de bediening om je tafel te activeren.': 'La mesa {n} aún no está abierta. Pide al personal que active tu mesa.',
      'is nog niet geopend. Vraag de bediening om je tafel te activeren': 'aún no está abierta. Pide al personal que active tu mesa',
      'Bestellen lukte niet. Probeer opnieuw': 'No se pudo hacer el pedido. Inténtalo de nuevo', 'Bestelling ophalen': 'Cargando pedido',
      'Je bestelling verschijnt hier zodra ze bevestigd is': 'Tu pedido aparece aquí en cuanto se confirme', 'Vertaler vereist internet': 'El traductor requiere internet',
      'Data-laag niet geladen': 'Capa de datos no cargada', 'De kaart is nog leeg': 'La carta aún está vacía',
      'Deze kaart is enkel om in te kijken. Bestellen kan ter plaatse, aan tafel': 'Esta carta es solo para consultar. Puedes pedir en el local, en la mesa',
      'Prijzen in euro, inclusief btw · Allergenen? Vraag het aan de bediening': 'Precios en euros, IVA incluido · ¿Alérgenos? Pregunta al personal',
      'Kissing Karrots Server · Powered by Tabula Rasa': 'Kissing Karrots Server · Powered by Tabula Rasa',
      'Google Translate — meer talen (internet': 'Google Translate — más idiomas (internet', 'bv': 'p. ej', 'Google Translate': 'Google Translate'
    }
  };
  Object.keys(GAST).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST[l]).forEach(function (k) { DICT[l][k] = GAST[l][k]; }); });

  var GAST_ALLERGEEN = {"en":{"Allergie of intolerantie":"Allergy or intolerance","Wijzig":"Change","Allergie":"Allergy","Intolerantie":"Intolerance","Welke allergenen":"Which allergens","Wat is het":"What is it","Ook sporen kunnen gevaarlijk zijn":"Even traces can be dangerous","Kleine hoeveelheden gaan meestal":"Small amounts are usually fine","Toon waar het in zit":"Show where it is","Zet dit op mijn bestelling, zodat de keuken het ziet":"Put this on my order, so the kitchen sees it","Toon de kaart":"Show the menu","Wissen":"Clear","Geschikt volgens onze recepten":"Suitable according to our recipes","Bevat wat je koos":"Contains what you chose","Niet aangeraden: vraag het aan de bediening":"Not recommended: ask the staff","Vraag het aan de bediening":"Ask the staff","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"Cross-contamination cannot be ruled out. Please tell the staff about your allergy","Volgens onze recepten. Kleine sporen zijn mogelijk":"According to our recipes. Small traces are possible","Mogelijk meer: vraag het aan de bediening":"Possibly more: ask the staff"},"pt":{"Allergie of intolerantie":"Alergia ou intolerância","Wijzig":"Alterar","Allergie":"Alergia","Intolerantie":"Intolerância","Welke allergenen":"Que alérgenos","Wat is het":"O que é","Ook sporen kunnen gevaarlijk zijn":"Até vestígios podem ser perigosos","Kleine hoeveelheden gaan meestal":"Pequenas quantidades costumam não fazer mal","Toon waar het in zit":"Mostrar onde está","Zet dit op mijn bestelling, zodat de keuken het ziet":"Pôr isto no meu pedido, para a cozinha ver","Toon de kaart":"Mostrar o cardápio","Wissen":"Limpar","Geschikt volgens onze recepten":"Adequado segundo as nossas receitas","Bevat wat je koos":"Contém o que escolheu","Niet aangeraden: vraag het aan de bediening":"Não recomendado: pergunte ao pessoal","Vraag het aan de bediening":"Pergunte ao pessoal","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"Não é possível excluir contaminação cruzada. Informe o pessoal sobre a sua alergia","Volgens onze recepten. Kleine sporen zijn mogelijk":"Segundo as nossas receitas. Podem existir pequenos vestígios","Mogelijk meer: vraag het aan de bediening":"Possivelmente mais: pergunte ao pessoal"},"ne":{"Allergie of intolerantie":"एलर्जी वा असहिष्णुता","Wijzig":"बदल्नुहोस्","Allergie":"एलर्जी","Intolerantie":"असहिष्णुता","Welke allergenen":"कुन एलर्जेन","Wat is het":"यो के हो","Ook sporen kunnen gevaarlijk zijn":"सानो अंश पनि खतरनाक हुन सक्छ","Kleine hoeveelheden gaan meestal":"थोरै मात्रा प्रायः ठीक हुन्छ","Toon waar het in zit":"यो कहाँ छ देखाउनुहोस्","Zet dit op mijn bestelling, zodat de keuken het ziet":"यो मेरो अर्डरमा राख्नुहोस्, ताकि भान्साले देखोस्","Toon de kaart":"मेनु देखाउनुहोस्","Wissen":"खाली गर्नुहोस्","Geschikt volgens onze recepten":"हाम्रो रेसिपीअनुसार उपयुक्त","Bevat wat je koos":"तपाईंले छान्नुभएको कुरा समावेश छ","Niet aangeraden: vraag het aan de bediening":"सिफारिस गरिँदैन: कर्मचारीलाई सोध्नुहोस्","Vraag het aan de bediening":"कर्मचारीलाई सोध्नुहोस्","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"मिसावट हुन सक्छ। कृपया आफ्नो एलर्जीबारे कर्मचारीलाई भन्नुहोस्","Volgens onze recepten. Kleine sporen zijn mogelijk":"हाम्रो रेसिपीअनुसार। सानो अंश हुन सक्छ","Mogelijk meer: vraag het aan de bediening":"अझै हुन सक्छ: कर्मचारीलाई सोध्नुहोस्"},"fr":{"Allergie of intolerantie":"Allergie ou intolérance","Wijzig":"Modifier","Allergie":"Allergie","Intolerantie":"Intolérance","Welke allergenen":"Quels allergènes","Wat is het":"De quoi s’agit-il","Ook sporen kunnen gevaarlijk zijn":"Même des traces peuvent être dangereuses","Kleine hoeveelheden gaan meestal":"De petites quantités passent généralement","Toon waar het in zit":"Montrer où cela se trouve","Zet dit op mijn bestelling, zodat de keuken het ziet":"Mettre ceci sur ma commande, pour que la cuisine le voie","Toon de kaart":"Afficher la carte","Wissen":"Effacer","Geschikt volgens onze recepten":"Convient selon nos recettes","Bevat wat je koos":"Contient ce que vous avez choisi","Niet aangeraden: vraag het aan de bediening":"Déconseillé : demandez au personnel","Vraag het aan de bediening":"Demandez au personnel","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"Une contamination croisée ne peut être exclue. Signalez votre allergie au personnel","Volgens onze recepten. Kleine sporen zijn mogelijk":"Selon nos recettes. De petites traces sont possibles","Mogelijk meer: vraag het aan de bediening":"Peut-être davantage : demandez au personnel"},"de":{"Allergie of intolerantie":"Allergie oder Unverträglichkeit","Wijzig":"Ändern","Allergie":"Allergie","Intolerantie":"Unverträglichkeit","Welke allergenen":"Welche Allergene","Wat is het":"Was ist es","Ook sporen kunnen gevaarlijk zijn":"Auch Spuren können gefährlich sein","Kleine hoeveelheden gaan meestal":"Kleine Mengen gehen meist","Toon waar het in zit":"Zeigen, worin es ist","Zet dit op mijn bestelling, zodat de keuken het ziet":"Auf meine Bestellung setzen, damit die Küche es sieht","Toon de kaart":"Karte anzeigen","Wissen":"Löschen","Geschikt volgens onze recepten":"Geeignet laut unseren Rezepten","Bevat wat je koos":"Enthält, was Sie gewählt haben","Niet aangeraden: vraag het aan de bediening":"Nicht empfohlen: fragen Sie das Personal","Vraag het aan de bediening":"Fragen Sie das Personal","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"Kreuzkontamination ist nicht auszuschließen. Bitte informieren Sie das Personal über Ihre Allergie","Volgens onze recepten. Kleine sporen zijn mogelijk":"Laut unseren Rezepten. Kleine Spuren sind möglich","Mogelijk meer: vraag het aan de bediening":"Möglicherweise mehr: fragen Sie das Personal"},"es":{"Allergie of intolerantie":"Alergia o intolerancia","Wijzig":"Cambiar","Allergie":"Alergia","Intolerantie":"Intolerancia","Welke allergenen":"Qué alérgenos","Wat is het":"Qué es","Ook sporen kunnen gevaarlijk zijn":"Incluso las trazas pueden ser peligrosas","Kleine hoeveelheden gaan meestal":"Las cantidades pequeñas suelen tolerarse","Toon waar het in zit":"Mostrar dónde está","Zet dit op mijn bestelling, zodat de keuken het ziet":"Poner esto en mi pedido, para que lo vea la cocina","Toon de kaart":"Mostrar la carta","Wissen":"Borrar","Geschikt volgens onze recepten":"Apto según nuestras recetas","Bevat wat je koos":"Contiene lo que elegiste","Niet aangeraden: vraag het aan de bediening":"No recomendado: pregunta al personal","Vraag het aan de bediening":"Pregunta al personal","Kruisbesmetting is niet uit te sluiten. Meld je allergie aan de bediening":"No se puede descartar la contaminación cruzada. Informa al personal de tu alergia","Volgens onze recepten. Kleine sporen zijn mogelijk":"Según nuestras recetas. Pueden existir pequeñas trazas","Mogelijk meer: vraag het aan de bediening":"Posiblemente más: pregunta al personal"}};
  Object.keys(GAST_ALLERGEEN).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_ALLERGEEN[l]).forEach(function (k) { DICT[l][k] = GAST_ALLERGEEN[l][k]; }); });

  var GAST_SUB = {"en":{"Tarwe":"Wheat","Spelt":"Spelt","Kamut":"Kamut","Rogge":"Rye","Gerst":"Barley","Haver":"Oats","Amandel":"Almond","Hazelnoot":"Hazelnut","Walnoot":"Walnut","Cashew":"Cashew","Pecan":"Pecan","Paranoot":"Brazil nut","Pistache":"Pistachio","Macadamia":"Macadamia","Welke soort? Niets aangeduid = alle soorten":"Which kind? Nothing marked = all kinds","eetcafé":"eetcafé"},"pt":{"Tarwe":"Trigo","Spelt":"Espelta","Kamut":"Kamut","Rogge":"Centeio","Gerst":"Cevada","Haver":"Aveia","Amandel":"Amêndoa","Hazelnoot":"Avelã","Walnoot":"Noz","Cashew":"Caju","Pecan":"Pecã","Paranoot":"Castanha-do-pará","Pistache":"Pistácio","Macadamia":"Macadâmia","Welke soort? Niets aangeduid = alle soorten":"Que tipo? Nada marcado = todos os tipos","eetcafé":"eetcafé"},"ne":{"Tarwe":"गहुँ","Spelt":"स्पेल्ट","Kamut":"कामुत","Rogge":"राई","Gerst":"जौ","Haver":"जई","Amandel":"बदाम","Hazelnoot":"हेजलनट","Walnoot":"ओखर","Cashew":"काजु","Pecan":"पेकान","Paranoot":"ब्राजिल नट","Pistache":"पिस्ता","Macadamia":"म्याकाडामिया","Welke soort? Niets aangeduid = alle soorten":"कुन प्रकार? केही नचिन्हे = सबै प्रकार","eetcafé":"eetcafé"},"fr":{"Tarwe":"Blé","Spelt":"Épeautre","Kamut":"Kamut","Rogge":"Seigle","Gerst":"Orge","Haver":"Avoine","Amandel":"Amande","Hazelnoot":"Noisette","Walnoot":"Noix","Cashew":"Cajou","Pecan":"Pécan","Paranoot":"Noix du Brésil","Pistache":"Pistache","Macadamia":"Macadamia","Welke soort? Niets aangeduid = alle soorten":"Quel type ? Rien de coché = tous les types","eetcafé":"eetcafé"},"de":{"Tarwe":"Weizen","Spelt":"Dinkel","Kamut":"Kamut","Rogge":"Roggen","Gerst":"Gerste","Haver":"Hafer","Amandel":"Mandel","Hazelnoot":"Haselnuss","Walnoot":"Walnuss","Cashew":"Cashew","Pecan":"Pekannuss","Paranoot":"Paranuss","Pistache":"Pistazie","Macadamia":"Macadamia","Welke soort? Niets aangeduid = alle soorten":"Welche Art? Nichts markiert = alle Arten","eetcafé":"eetcafé"},"es":{"Tarwe":"Trigo","Spelt":"Espelta","Kamut":"Kamut","Rogge":"Centeno","Gerst":"Cebada","Haver":"Avena","Amandel":"Almendra","Hazelnoot":"Avellana","Walnoot":"Nuez","Cashew":"Anacardo","Pecan":"Pacana","Paranoot":"Nuez de Brasil","Pistache":"Pistacho","Macadamia":"Macadamia","Welke soort? Niets aangeduid = alle soorten":"¿Qué tipo? Nada marcado = todos los tipos","eetcafé":"eetcafé"}};
  Object.keys(GAST_SUB).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_SUB[l]).forEach(function (k) { DICT[l][k] = GAST_SUB[l][k]; }); });
  // Deelknop bij elk gerecht (menu.html en website-menu.html).
  var GAST_DELEN = {"en":{"Delen":"Share","Link gekopieerd":"Link copied","Kopieer deze link":"Copy this link","Dit gerecht staat nu niet op de kaart":"This dish is not on the menu right now"},"pt":{"Delen":"Partilhar","Link gekopieerd":"Link copiado","Kopieer deze link":"Copie este link","Dit gerecht staat nu niet op de kaart":"Este prato não está no cardápio neste momento"},"ne":{"Delen":"सेयर गर्नुहोस्","Link gekopieerd":"लिङ्क कपी भयो","Kopieer deze link":"यो लिङ्क कपी गर्नुहोस्","Dit gerecht staat nu niet op de kaart":"यो परिकार अहिले मेनुमा छैन"},"fr":{"Delen":"Partager","Link gekopieerd":"Lien copié","Kopieer deze link":"Copiez ce lien","Dit gerecht staat nu niet op de kaart":"Ce plat n’est pas à la carte pour le moment"},"de":{"Delen":"Teilen","Link gekopieerd":"Link kopiert","Kopieer deze link":"Diesen Link kopieren","Dit gerecht staat nu niet op de kaart":"Dieses Gericht steht gerade nicht auf der Karte"},"es":{"Delen":"Compartir","Link gekopieerd":"Enlace copiado","Kopieer deze link":"Copia este enlace","Dit gerecht staat nu niet op de kaart":"Este plato no está en la carta ahora mismo"}};
  Object.keys(GAST_DELEN).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_DELEN[l]).forEach(function (k) { DICT[l][k] = GAST_DELEN[l][k]; }); });
  // Reviewknoppen onderaan de kaart (menu.html en website-menu.html, v0.133.0).
  var GAST_REVIEW = {"en":{"Vond je het lekker? Laat een review achter":"Did you enjoy it? Leave a review","Review op Google":"Review on Google","Review op Tripadvisor":"Review on Tripadvisor"},"pt":{"Vond je het lekker? Laat een review achter":"Gostou? Deixe uma avaliação","Review op Google":"Avaliar no Google","Review op Tripadvisor":"Avaliar no Tripadvisor"},"ne":{"Vond je het lekker? Laat een review achter":"मन पर्‍यो? समीक्षा लेख्नुहोस्","Review op Google":"Google मा समीक्षा","Review op Tripadvisor":"Tripadvisor मा समीक्षा"},"fr":{"Vond je het lekker? Laat een review achter":"Vous avez aimé ? Laissez un avis","Review op Google":"Avis sur Google","Review op Tripadvisor":"Avis sur Tripadvisor"},"de":{"Vond je het lekker? Laat een review achter":"Hat es Ihnen geschmeckt? Hinterlassen Sie eine Bewertung","Review op Google":"Bewertung auf Google","Review op Tripadvisor":"Bewertung auf Tripadvisor"},"es":{"Vond je het lekker? Laat een review achter":"¿Le ha gustado? Deje una reseña","Review op Google":"Reseña en Google","Review op Tripadvisor":"Reseña en Tripadvisor"}};
  Object.keys(GAST_REVIEW).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_REVIEW[l]).forEach(function (k) { DICT[l][k] = GAST_REVIEW[l][k]; }); });
  // v0.143.0: één bestelling per tafel tegelijk
  var GAST_GELIJK = {"en":{"Dit mandje is al besteld door je tafel":"Your table has already ordered this basket","Lukte niet. Probeer opnieuw":"That didn't work. Please try again"},"pt":{"Dit mandje is al besteld door je tafel":"A sua mesa já fez o pedido deste cesto","Lukte niet. Probeer opnieuw":"Não funcionou. Tente novamente"},"ne":{"Dit mandje is al besteld door je tafel":"तपाईंको टेबलले यो टोकरी पहिले नै अर्डर गरिसकेको छ","Lukte niet. Probeer opnieuw":"सफल भएन। फेरि प्रयास गर्नुहोस्"},"fr":{"Dit mandje is al besteld door je tafel":"Votre table a déjà commandé ce panier","Lukte niet. Probeer opnieuw":"Cela n’a pas fonctionné. Veuillez réessayer"},"de":{"Dit mandje is al besteld door je tafel":"Ihr Tisch hat diesen Warenkorb bereits bestellt","Lukte niet. Probeer opnieuw":"Das hat nicht geklappt. Bitte versuchen Sie es erneut"},"es":{"Dit mandje is al besteld door je tafel":"Tu mesa ya ha pedido esta cesta","Lukte niet. Probeer opnieuw":"No ha funcionado. Inténtalo de nuevo"}};
  Object.keys(GAST_GELIJK).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_GELIJK[l]).forEach(function (k) { DICT[l][k] = GAST_GELIJK[l][k]; }); });

  // v0.181.0: de bediening verplaatste de tafel, de gsm verhuist mee
  var GAST_VERHUIS = {"en":{"Je tafel is verplaatst. Je zit nu aan":"Your table has been moved. You are now at","Je mandje en je bestellingen zijn mee verhuisd":"Your basket and your orders have moved with you","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"You now share one basket and one bill with the people already at this table","Begrepen":"Got it"},"pt":{"Je tafel is verplaatst. Je zit nu aan":"A sua mesa foi mudada. Agora está na","Je mandje en je bestellingen zijn mee verhuisd":"O seu cesto e os seus pedidos mudaram consigo","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"Agora partilha um só cesto e uma só conta com quem já estava nesta mesa","Begrepen":"Entendido"},"ne":{"Je tafel is verplaatst. Je zit nu aan":"तपाईंको टेबल सारिएको छ। अब तपाईं यहाँ हुनुहुन्छ","Je mandje en je bestellingen zijn mee verhuisd":"तपाईंको टोकरी र अर्डरहरू पनि सँगै सारिए","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"अब तपाईं यस टेबलमा पहिलेदेखि बसेकासँग एउटै टोकरी र एउटै बिल बाँड्नुहुन्छ","Begrepen":"बुझेँ"},"fr":{"Je tafel is verplaatst. Je zit nu aan":"Votre table a été déplacée. Vous êtes maintenant à la","Je mandje en je bestellingen zijn mee verhuisd":"Votre panier et vos commandes vous ont suivi","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"Vous partagez maintenant un seul panier et une seule addition avec les personnes déjà à cette table","Begrepen":"Compris"},"de":{"Je tafel is verplaatst. Je zit nu aan":"Ihr Tisch wurde gewechselt. Sie sitzen jetzt an","Je mandje en je bestellingen zijn mee verhuisd":"Ihr Warenkorb und Ihre Bestellungen sind mit umgezogen","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"Sie teilen jetzt einen Warenkorb und eine Rechnung mit den Gästen, die schon an diesem Tisch saßen","Begrepen":"Verstanden"},"es":{"Je tafel is verplaatst. Je zit nu aan":"Su mesa ha cambiado. Ahora está en la","Je mandje en je bestellingen zijn mee verhuisd":"Su cesta y sus pedidos se han trasladado con usted","Je deelt nu één mandje en één rekening met wie al aan deze tafel zat":"Ahora comparte una sola cesta y una sola cuenta con quienes ya estaban en esta mesa","Begrepen":"Entendido"}};
  Object.keys(GAST_VERHUIS).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_VERHUIS[l]).forEach(function (k) { DICT[l][k] = GAST_VERHUIS[l][k]; }); });

  // Kaartblad (testmenu.html sinds v0.151.0, menu.html sinds v0.180.0). Een vertaling die al bestond, wint.
  var GAST_KAARTBLAD = {"en":{"Eten":"Food","Drinken":"Drinks","Bevat":"Contains","glas":"glass","fles":"bottle","Van 't vat":"On tap","Op fles":"Bottled","Zonder alcohol":"Alcohol-free","Minder":"Less","Meer":"More"},"pt":{"Eten":"Comida","Drinken":"Bebidas","Bevat":"Contém","glas":"copo","fles":"garrafa","Van 't vat":"À pressão","Op fles":"Em garrafa","Zonder alcohol":"Sem álcool","Minder":"Menos","Meer":"Mais"},"ne":{"Eten":"खाना","Drinken":"पेय","Bevat":"समावेश छ","glas":"गिलास","fles":"बोतल","Van 't vat":"ट्यापबाट","Op fles":"बोतलमा","Zonder alcohol":"अल्कोहलरहित","Minder":"घटाउनुहोस्","Meer":"थप्नुहोस्"},"fr":{"Eten":"Manger","Drinken":"Boire","Bevat":"Contient","glas":"verre","fles":"bouteille","Van 't vat":"À la pression","Op fles":"En bouteille","Zonder alcohol":"Sans alcool","Minder":"Moins","Meer":"Plus"},"de":{"Eten":"Essen","Drinken":"Trinken","Bevat":"Enthält","glas":"Glas","fles":"Flasche","Van 't vat":"Vom Fass","Op fles":"Aus der Flasche","Zonder alcohol":"Alkoholfrei","Minder":"Weniger","Meer":"Mehr"},"es":{"Eten":"Comer","Drinken":"Beber","Bevat":"Contiene","glas":"copa","fles":"botella","Van 't vat":"De barril","Op fles":"En botella","Zonder alcohol":"Sin alcohol","Minder":"Menos","Meer":"Más"}};
  Object.keys(GAST_KAARTBLAD).forEach(function (l) { DICT[l] = DICT[l] || {}; Object.keys(GAST_KAARTBLAD[l]).forEach(function (k) { if (DICT[l][k] == null) DICT[l][k] = GAST_KAARTBLAD[l][k]; }); });

  // v0.155.0: wat op de klantenkaart nog Nederlands bleef (Engels en Portugees stonden enkel in js/i18n-os-*.js, dat de gastkaart niet laadt).
  var GAST_REST = {"en":{"Tafelnummer":"Table number","— verplicht":"— required","Opmerking (max 20)":"Note (max 20)","Meer talen":"More languages","Sluiten":"Close","toegevoegd":"added","t/m":"until"},"pt":{"Tafelnummer":"Número da mesa","— verplicht":"— obrigatório","Opmerking (max 20)":"Nota (máx. 20)","Meer talen":"Mais idiomas","Sluiten":"Fechar","toegevoegd":"adicionado","t/m":"até"},"fr":{"toegevoegd":"ajouté","t/m":"jusqu’au"},"de":{"toegevoegd":"hinzugefügt","t/m":"bis"},"es":{"toegevoegd":"añadido","t/m":"hasta el"},"ne":{"toegevoegd":"थपियो","t/m":"सम्म"}};
  Object.keys(GAST_REST).forEach(function (l) { Object.keys(GAST_REST[l]).forEach(function (k) { if (DICT[l][k] == null) DICT[l][k] = GAST_REST[l][k]; }); });

  /* ---- opzoeken ----
     Een tekst wordt in deze volgorde gezocht: (1) letterlijk, (2) met getallen als {n}, (3) zonder getallen,
     bedragen en leestekens aan de randen ("12 gerechten" -> "gerechten"), (4) beide samen. Zo hoeft het
     woordenboek geen "Lopende week - week 44" voor elke week te bevatten. Ontbreekt een tekst in de gekozen
     taal, dan wordt de Engelse vertaling getoond (nooit Nederlands als er Engels bestaat).
     De test tests/vertaling.test.js gebruikt dezelfde functies (I18N.kern), zodat code en test hetzelfde zoeken. */
  var EDGE = /^([\s\d€$%.,:;·•…+×*()\[\]\/→←↑↓"'“”‘’!?–—\-]*)([\s\S]*?)([\s\d€$%.,:;·•…+×*()\[\]\/→←↑↓"'“”‘’!?–—\-]*)$/;
  var NUM = /\d+(?:[.,]\d+)*/g;
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function kern(s) { var t = norm(s), e = EDGE.exec(t); return e ? e[2] : t; }
  function sjabloon(t) { var nums = []; var k = t.replace(NUM, function (x) { nums.push(x); return '{n}'; }); return { k: k, nums: nums }; }
  function vul(v, nums) { var i = 0; return v.replace(/\{n\}/g, function () { return i < nums.length ? nums[i++] : '{n}'; }); }
  function hoofd(v, naarKlein) { // eerste letter van de vertaling volgt die van de bron (maar laat afkortingen als OS met rust)
    var c = v.charAt(0); if (!c || (v.charAt(1) && v.charAt(1) === v.charAt(1).toUpperCase() && /[A-Z]/.test(v.charAt(1)))) return v;
    return (naarKlein ? c.toLowerCase() : c.toUpperCase()) + v.slice(1);
  }
  function find(m, t, alt) {
    if (!m) return null;
    if (m[t] != null) return m[t];
    if (!alt && /[A-Za-z]/.test(t.charAt(0))) { // dezelfde zin met een hoofdletter meer of minder (midden in een zin)
      var c = t.charAt(0), isKlein = c === c.toLowerCase(), r0 = find(m, (isKlein ? c.toUpperCase() : c.toLowerCase()) + t.slice(1), true);
      if (r0 != null) return hoofd(r0, isKlein);
    }
    var s = /\d/.test(t) ? sjabloon(t) : null;
    if (s && m[s.k] != null) return vul(m[s.k], s.nums);
    var e = EDGE.exec(t);
    if (e && e[2] && e[2] !== t) {
      if (m[e[2]] != null) return e[1] + m[e[2]] + e[3];
      var s2 = /\d/.test(e[2]) ? sjabloon(e[2]) : null;
      if (s2 && m[s2.k] != null) return e[1] + vul(m[s2.k], s2.nums) + e[3];
    }
    return null;
  }
  var gemist = {};
  function tr(src) {
    var t = norm(src); if (!t || lang === 'nl') return src;
    var r = find(DICT[lang], t); if (r == null && lang !== 'en') r = find(DICT.en, t);
    if (r == null) { if (lang !== 'nl' && /[A-Za-zÀ-ÿ]{3}/.test(t)) gemist[t] = 1; return src; }
    return src.match(/^\s*/)[0] + r + src.match(/\s*$/)[0];
  }
  function add(l, woorden) { DICT[l] = DICT[l] || {}; for (var k in woorden) if (Object.prototype.hasOwnProperty.call(woorden, k)) DICT[l][k] = woorden[k]; if (document.body) applyAll(); }

  var orig = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  var mo = null, pending = false;

  function inSvc(node) { var e = node && node.nodeType === 3 ? node.parentNode : node; while (e) { if (e.id === 'svc-root' || e.id === 'fnb-tabs') return true; e = e.parentNode; } return false; }

  function translateText(root) {
    var m = DICT[lang];
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode; if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        if (inSvc(n)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) {
      var source; if (orig && orig.has(n)) source = orig.get(n); else { source = n.nodeValue; if (orig) orig.set(n, source); }
      if (lang === 'nl') { if (n.nodeValue !== source) n.nodeValue = source; return; }
      var val = tr(source);
      if (n.nodeValue !== val) n.nodeValue = val;
    });
  }
  function translateAttrs(root) {
    var m = DICT[lang];
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attr) {
      root.querySelectorAll('[' + attr + ']').forEach(function (e) {
        if (inSvc(e)) return;
        var store = '__i18n_' + attr;
        var src = e[store]; if (src == null) { src = e.getAttribute(attr) || ''; e[store] = src; }
        if (lang === 'nl') { e.setAttribute(attr, src); return; }
        e.setAttribute(attr, tr(src));
      });
    });
  }
  function applyTo(root) { try { translateText(root); translateAttrs(root); } catch (e) {} }
  var paused = false;
  function pause() { paused = true; if (mo) mo.disconnect(); }
  function resume() { paused = false; connect(); applyTo(document.body); }
  function connect() {
    if (paused) return;
    if (!('MutationObserver' in window)) return;
    // v0.133.1: requestAnimationFrame tikt niet zolang de pagina niet in beeld is (tabblad op de achtergrond, kaart geopend vanuit
    // WhatsApp). Dan bleef 'pending' voor altijd waar en werd niets nieuws meer vertaald. Nu wint wie eerst komt: het beeld of 120 ms.
    if (!mo) mo = new MutationObserver(function () {
      if (pending) return; pending = true;
      var gedaan = false, t = null;
      function doe() { if (gedaan) return; gedaan = true; if (t) clearTimeout(t); pending = false; if (mo) mo.disconnect(); applyTo(document.body); connect(); }
      t = setTimeout(doe, 120);
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(doe);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  function updateFlags() { document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === lang); }); }
  function applyAll() { if (mo) mo.disconnect(); applyTo(document.body); connect(); updateFlags(); }
  function setLang(l) { paused = false; lang = ['en', 'pt', 'fr', 'de', 'es', 'ne'].indexOf(l) >= 0 ? l : 'nl'; try { localStorage.setItem(STORE, lang); } catch (e) {} applyAll(); }

  function closeLangMenus() {
    document.querySelectorAll('.lang-menu').forEach(function (m) { m.hidden = true; });
    document.querySelectorAll('.lang-globe').forEach(function (g) { g.setAttribute('aria-expanded', 'false'); });
  }
  function init() {
    document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); closeLangMenus(); }); });
    document.querySelectorAll('.lang-globe').forEach(function (g) {
      g.addEventListener('click', function (e) {
        e.stopPropagation();
        var menu = g.parentNode.querySelector('.lang-menu'); if (!menu) return;
        var willOpen = menu.hidden; closeLangMenus();
        if (willOpen) { menu.hidden = false; g.setAttribute('aria-expanded', 'true'); }
      });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.lang-switch')) closeLangMenus(); });
    applyAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.I18N = { setLang: setLang, getLang: function () { return lang; }, apply: applyAll, pause: pause, resume: resume,
    add: add, kern: kern, find: find, vertaal: function (l, s) { var oud = lang; lang = l; try { return tr(s); } finally { lang = oud; } }, dict: function () { return DICT; }, missing: function () { return Object.keys(gemist); } };
})();
